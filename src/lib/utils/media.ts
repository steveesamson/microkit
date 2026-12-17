/**
 * client.ts — browser library for deferred S3 uploads (Quill v2 friendly).
 *
 * Flow:
 *   1. While editing:   const blobUrl = uploader.add(file);  // no network
 *                       quill.insertEmbed(index, 'image', blobUrl);
 *   0. Create once:     const uploader = new DeferredMediaUploader({ endpoint: '/api/uploads' });
 *   2. On form submit:  const { delta } = await uploader.uploadAndReplace(quill.getContents(), html);
 *                       await fetch('/api/posts', { body: JSON.stringify({ content: delta }) });
 *   3. After saving:    uploader.dispose();   // revokes blob URLs
 *
 * Small files  -> one presigned PUT (XHR, with progress).
 * Large files  -> S3 multipart: parts are sliced from the File, each part is signed
 *                 just-in-time, uploaded in parallel with retries, then completed.
 *                 On failure/abort the multipart upload is aborted server-side.
 *
 * Failed batches keep successfully uploaded files, so calling upload again only
 * retries what's left.
 */

/* ────────────────────────────────────────────────────────────────────────────
 * Wire protocol (keep in sync with server.ts)
 * ──────────────────────────────────────────────────────────────────────────── */
import type { MediaKind, PreviewableMedia } from '$lib/types.js';
import { isBlobUrl } from './quill/embed-data.js';
interface PresignRequest {
	fileName: string;
	contentType: string;
	size: number;
}
interface SinglePresignResponse {
	strategy: 'single';
	key: string;
	url: string;
	method: 'PUT';
	headers: Record<string, string>;
	expiresIn: number;
	publicUrl?: string;
}
interface MultipartPresignResponse {
	strategy: 'multipart';
	key: string;
	uploadId: string;
	partSize: number;
	partCount: number;
	publicUrl?: string;
}
type PresignResponse = SinglePresignResponse | MultipartPresignResponse;

interface SignPartsResponse {
	urls: Array<{ partNumber: number; url: string }>;
	expiresIn: number;
}
interface CompletedPart {
	partNumber: number;
	etag: string;
}
interface CompleteResponse {
	key: string;
	size: number;
	publicUrl?: string;
}

/* ────────────────────────────────────────────────────────────────────────────
 * Public types
 * ──────────────────────────────────────────────────────────────────────────── */

export type UploadErrorCode =
	| 'ABORTED'
	| 'NETWORK'
	| 'HTTP' // S3 returned a non-2xx
	| 'SERVER' // your Express middleware returned a non-2xx
	| 'VALIDATION' // client-side validation failed / unknown blob URL
	| 'MISSING_ETAG' // bucket CORS lacks ExposeHeaders: ETag
	| 'INVALID_RESPONSE'
	| 'UNKNOWN';

export class UploadError extends Error {
	readonly code: UploadErrorCode;
	readonly status: number | undefined;
	/** Error code from the server body (e.g. "FILE_TOO_LARGE") when available. */
	readonly serverCode: string | undefined;
	readonly retryable: boolean;

	constructor(
		message: string,
		code: UploadErrorCode,
		opts: { status?: number; serverCode?: string; retryable?: boolean; cause?: unknown } = {}
	) {
		super(message, opts.cause !== undefined ? { cause: opts.cause } : undefined);
		this.name = 'UploadError';
		this.code = code;
		this.status = opts.status;
		this.serverCode = opts.serverCode;
		this.retryable = opts.retryable ?? false;
	}
}

export interface UploadFailure {
	blobUrl: string;
	fileName: string;
	error: UploadError;
}

/** Thrown when one or more files in a batch failed. Successful files are retained for retry. */
export class MediaUploadBatchError extends Error {
	constructor(public readonly failures: readonly UploadFailure[]) {
		super(
			`${failures.length} upload(s) failed: ` +
				failures.map((f) => `${f.fileName} (${f.error.message})`).join('; ')
		);
		this.name = 'MediaUploadBatchError';
	}
}

export type MediaStatus = 'pending' | 'uploading' | 'uploaded' | 'failed';

export interface UploadedMedia {
	key: string;
	/** Final URL: resolveUrl() ?? server publicUrl ?? key */
	url: string;
	size: number;
	contentType: string;
}

export interface PendingMedia {
	readonly blobUrl: string;
	readonly file: Blob;
	readonly fileName: string;
	readonly contentType: string;
	readonly size: number;
	status: MediaStatus;
	result?: UploadedMedia;
	error?: UploadError;
}

export interface UploadProgress {
	loadedBytes: number;
	totalBytes: number;
	/** 0–100 */
	percent: number;
	completedFiles: number;
	totalFiles: number;
}

export interface UploadRunOptions {
	signal?: AbortSignal;
	onProgress?: (progress: UploadProgress) => void;
}

export interface MediaUploaderOptions {
	/** Base URL where the Express middleware is mounted, e.g. "/api/uploads". Required before uploading. */
	endpoint?: string;
	/** Fetch used for requests to your API (not to S3). Defaults to the global fetch. */
	fetchImpl?: typeof fetch;
	/** Auth headers etc. Called before every request to your API (not to S3). */
	getHeaders?: () => HeadersInit | Promise<HeadersInit>;
	credentials?: RequestCredentials;
	/** Files uploaded in parallel. Default 3. */
	fileConcurrency?: number;
	/** Parts uploaded in parallel per multipart file. Default 4. */
	partConcurrency?: number;
	/** Retries per request/part (network errors, 5xx, 429, 408). Default 3. */
	maxRetries?: number;
	retryBaseDelayMs?: number;
	/** Return an error message to reject a file early (server remains authoritative). */
	validate?: (
		file: Blob,
		meta: { fileName: string; contentType: string }
	) => string | null | undefined | void;
	/** Map server key / publicUrl to the URL stored in your document. */
	resolveUrl?: (key: string, publicUrl: string | undefined) => string;
}

// Media type detection lives in core (no uploader there); re-exported here for existing imports.
import { detectMedia, extensionOf, type DetectedMedia } from '@steveesamson/microform';
export { detectMedia, extensionOf, type DetectedMedia };

/* ────────────────────────────────────────────────────────────────────────────
 * Uploader
 * ──────────────────────────────────────────────────────────────────────────── */

export class DeferredMediaUploader {
	private readonly items = new Map<string, PendingMedia>();
	private readonly check = new Set<string>();
	private readonly endpoint: string;
	private readonly fetchImpl: typeof fetch;
	private readonly cfg: Required<
		Pick<
			MediaUploaderOptions,
			'fileConcurrency' | 'partConcurrency' | 'maxRetries' | 'retryBaseDelayMs'
		>
	>;

	constructor(private readonly opts: MediaUploaderOptions = {}) {
		this.endpoint = opts.endpoint ?? '';
		this.fetchImpl = opts.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
		this.cfg = {
			fileConcurrency: Math.max(1, opts.fileConcurrency ?? 3),
			partConcurrency: Math.max(1, opts.partConcurrency ?? 4),
			maxRetries: Math.max(0, opts.maxRetries ?? 3),
			retryBaseDelayMs: Math.max(0, opts.retryBaseDelayMs ?? 500)
		};
	}

	/* ── registry ── */

	/**
	 * Registers a file and returns it as media to display in the editor. Never touches the network.
	 * kind and fileType are worked out from the file (see detectMedia); pass `kind` only to
	 * override it, e.g. 'avatar' or 'hero', which can't be told from the file itself.
	 */
	add(
		file: File | Blob,
		meta: { fileName?: string; contentType?: string; kind?: MediaKind } = {}
	): PreviewableMedia | undefined {
		const fileName = meta.fileName ?? (file instanceof File ? file.name : 'file');
		if (this.check.has(fileName)) {
			return;
		}
		const detected = detectMedia(fileName, meta.contentType ?? file.type);
		const { contentType, fileType } = detected;
		const kind = meta.kind ?? detected.kind;

		const message = this.opts.validate?.(file, { fileName, contentType });
		if (message) throw new UploadError(message, 'VALIDATION');
		if (file.size === 0) throw new UploadError(`"${fileName}" is empty`, 'VALIDATION');
		// Only remember the name once the file is accepted, so a rejected file can be picked again.
		this.check.add(fileName);

		const blobUrl = URL.createObjectURL(file);
		if (!this.items.has(blobUrl)) {
			this.items.set(blobUrl, {
				blobUrl,
				file,
				fileName,
				contentType,
				size: file.size,
				status: 'pending'
			});
			return { url: blobUrl, fileType, type: 'file', kind, fileName };
		}
		return;
	}

	hasPending(): boolean {
		return !!this.items.size;
	}

	has(blobUrl: string): boolean {
		return this.items.has(blobUrl);
	}

	get(blobUrl: string): Readonly<PendingMedia> | undefined {
		return this.items.get(blobUrl);
	}

	/**
	 * Explicitly forget a file. NOT needed when the user deletes media in Quill:
	 * unreferenced blobs are simply skipped at upload time (and undo keeps working).
	 */
	remove(blobUrl: string): void {
		if (this.items.delete(blobUrl)) URL.revokeObjectURL(blobUrl);
	}

	removeMedia(m: PreviewableMedia): void {
		if (this.items.delete(m.url)) URL.revokeObjectURL(m.url);
		if (m.fileName) this.check.delete(m.fileName);
	}
	/** Revokes every blob URL and clears the registry. Call after a successful save / on unmount. */
	dispose(): void {
		for (const url of this.items.keys()) URL.revokeObjectURL(url);
		this.items.clear();
		this.check.clear();
	}

	/* ── high-level API ── */

	/** Uploads every media blob referenced in the delta and returns a copy with final URLs. */
	async uploadAndReplace<T extends DeltaLike>(
		delta: T,
		html: string,
		run: UploadRunOptions = {}
	): Promise<{ delta: DeltaLike; html: string; uploads: ReadonlyMap<string, UploadedMedia> }> {
		const uploads = await this.upload(extractBlobUrls(delta), run);
		const urlMap = new Map([...uploads].map(([blob, u]) => [blob, u.url] as const));
		return {
			delta: replaceBlobUrlsInDelta(delta, urlMap),
			html: replaceBlobUrlsInHtml(html, urlMap),
			uploads
		};
	}

	/**
	 * Uploads the given blob URLs. Resolves with blobUrl -> UploadedMedia.
	 * Throws MediaUploadBatchError if any file failed (others are kept — call again to retry),
	 * or UploadError('ABORTED') if the signal fired.
	 */
	async upload(
		blobUrls: Iterable<string>,
		run: UploadRunOptions = {}
	): Promise<Map<string, UploadedMedia>> {
		const unique = [...new Set(blobUrls)];
		const targets: PendingMedia[] = [];
		for (const url of unique) {
			const item = this.items.get(url);
			if (!item) {
				throw new UploadError(
					`Unknown media URL (not registered with this uploader): ${url}`,
					'VALIDATION'
				);
			}
			targets.push(item);
		}
		if (!this.endpoint && targets.some((t) => t.status !== 'uploaded')) {
			throw new UploadError(
				'No upload endpoint set: pass { endpoint } to DeferredMediaUploader',
				'VALIDATION'
			);
		}

		// Progress bookkeeping (bytes per file)
		const loaded = new Map<string, number>(
			targets.map((t) => [t.blobUrl, t.status === 'uploaded' ? t.size : 0])
		);
		const totalBytes = targets.reduce((s, t) => s + t.size, 0);
		const emit = (): void => {
			if (!run.onProgress) return;
			const loadedBytes = [...loaded.values()].reduce((s, n) => s + n, 0);
			run.onProgress({
				loadedBytes,
				totalBytes,
				percent: totalBytes === 0 ? 100 : Math.min(100, (loadedBytes / totalBytes) * 100),
				completedFiles: targets.filter((t) => t.status === 'uploaded').length,
				totalFiles: targets.length
			});
		};
		emit();

		const failures: UploadFailure[] = [];
		const todo = targets.filter((t) => t.status !== 'uploaded');

		await runPool(
			todo,
			this.cfg.fileConcurrency,
			async (item) => {
				item.status = 'uploading';
				delete item.error;
				try {
					item.result = await this.uploadOne(item, run.signal, (n) => {
						loaded.set(item.blobUrl, n);
						emit();
					});
					item.status = 'uploaded';
					loaded.set(item.blobUrl, item.size);
					emit();
				} catch (e) {
					const error = toUploadError(e);
					item.status = 'failed';
					item.error = error;
					loaded.set(item.blobUrl, 0);
					failures.push({ blobUrl: item.blobUrl, fileName: item.fileName, error });
					emit();
				}
			},
			{ failFast: run.signal?.aborted ?? false }
		);

		if (run.signal?.aborted) throw new UploadError('Upload aborted', 'ABORTED');
		if (failures.length > 0) throw new MediaUploadBatchError(failures);

		const out = new Map<string, UploadedMedia>();
		for (const t of targets) if (t.result) out.set(t.blobUrl, t.result);
		return out;
	}

	/* ── per-file upload ── */

	private async uploadOne(
		item: PendingMedia,
		signal: AbortSignal | undefined,
		onLoaded: (bytes: number) => void
	): Promise<UploadedMedia> {
		const body: PresignRequest = {
			fileName: item.fileName,
			contentType: item.contentType,
			size: item.size
		};
		const presign = await this.api<PresignResponse>('/presign', body, signal);

		const finish = (key: string, publicUrl: string | undefined): UploadedMedia => ({
			key,
			url: this.opts.resolveUrl?.(key, publicUrl) ?? publicUrl ?? key,
			size: item.size,
			contentType: item.contentType
		});

		if (presign.strategy === 'single') {
			await withRetry(
				() => {
					onLoaded(0);
					return putBlob(presign.url, item.file, presign.headers, signal, onLoaded);
				},
				{ retries: this.cfg.maxRetries, baseDelayMs: this.cfg.retryBaseDelayMs, signal }
			);
			return finish(presign.key, presign.publicUrl);
		}
		return this.uploadMultipart(item, presign, signal, onLoaded, finish);
	}

	private async uploadMultipart(
		item: PendingMedia,
		p: MultipartPresignResponse,
		signal: AbortSignal | undefined,
		onLoaded: (bytes: number) => void,
		finish: (key: string, publicUrl: string | undefined) => UploadedMedia
	): Promise<UploadedMedia> {
		const { key, uploadId, partSize, partCount } = p;
		const fileAbort = linkedController(signal);
		const partLoaded = new Array<number>(partCount).fill(0);
		const completed: CompletedPart[] = [];
		const report = (): void => onLoaded(partLoaded.reduce((s, n) => s + n, 0));

		try {
			const partNumbers = Array.from({ length: partCount }, (_, i) => i + 1);
			const errors = await runPool(
				partNumbers,
				this.cfg.partConcurrency,
				async (partNumber) => {
					const start = (partNumber - 1) * partSize;
					const blob = item.file.slice(start, Math.min(start + partSize, item.size));

					const etag = await withRetry(
						async () => {
							partLoaded[partNumber - 1] = 0;
							report();
							// Sign right before use: long uploads never hit URL expiry, and a retry gets a fresh URL.
							const signed = await this.api<SignPartsResponse>(
								'/multipart/sign-parts',
								{ key, uploadId, partNumbers: [partNumber] },
								fileAbort.signal
							);
							const url = signed.urls.find((u) => u.partNumber === partNumber)?.url;
							if (!url)
								throw new UploadError('Server did not sign the requested part', 'INVALID_RESPONSE');

							const res = await putBlob(url, blob, {}, fileAbort.signal, (n) => {
								partLoaded[partNumber - 1] = n;
								report();
							});
							if (!res.etag) {
								throw new UploadError(
									'S3 did not expose the ETag header. Add "ETag" to ExposeHeaders in the bucket CORS config.',
									'MISSING_ETAG'
								);
							}
							return res.etag;
						},
						{
							retries: this.cfg.maxRetries,
							baseDelayMs: this.cfg.retryBaseDelayMs,
							signal: fileAbort.signal
						}
					);

					partLoaded[partNumber - 1] = blob.size;
					report();
					completed.push({ partNumber, etag });
				},
				{ failFast: true, onError: () => fileAbort.abort() }
			);

			if (errors.length > 0) {
				if (signal?.aborted) throw new UploadError('Upload aborted', 'ABORTED');
				// Surface the root cause, not the cascade of ABORTED errors we triggered ourselves.
				const root =
					errors.map(toUploadError).find((e) => e.code !== 'ABORTED') ?? toUploadError(errors[0]);
				throw root;
			}

			completed.sort((a, b) => a.partNumber - b.partNumber);
			const done = await this.api<CompleteResponse>(
				'/multipart/complete',
				{ key, uploadId, parts: completed },
				signal
			);
			return finish(done.key, done.publicUrl);
		} catch (e) {
			// Best effort: free the orphaned parts. Deliberately no signal (the user's may already be aborted).
			await this.api('/multipart/abort', { key, uploadId }, undefined, 0).catch(() => undefined);
			throw e;
		}
	}

	/* ── API transport ── */

	private async api<T>(
		path: string,
		body: unknown,
		signal?: AbortSignal,
		retries = this.cfg.maxRetries
	): Promise<T> {
		return withRetry(
			async () => {
				let res: Response;
				try {
					const headers = new Headers((await this.opts.getHeaders?.()) ?? {});
					headers.set('Content-Type', 'application/json');
					res = await this.fetchImpl(`${this.endpoint}${path}`, {
						method: 'POST',
						headers,
						body: JSON.stringify(body),
						credentials: this.opts.credentials ?? 'same-origin',
						...(signal ? { signal } : {})
					});
				} catch (e) {
					throw toUploadError(e);
				}

				if (!res.ok) throw await readServerError(res);
				if (res.status === 204) return undefined as T;
				try {
					return (await res.json()) as T;
				} catch (e) {
					throw new UploadError('Server returned an invalid JSON response', 'INVALID_RESPONSE', {
						cause: e
					});
				}
			},
			{ retries, baseDelayMs: this.cfg.retryBaseDelayMs, ...(signal ? { signal } : {}) }
		);
	}
}

/* ────────────────────────────────────────────────────────────────────────────
 * Quill Delta helpers
 * ──────────────────────────────────────────────────────────────────────────── */

export interface QuillOpLike {
	insert?: string | Record<string, unknown>;
	retain?: number | Record<string, unknown>;
	delete?: number;
	attributes?: Record<string, unknown>;
}
/** Structural type: works with Quill's `Delta` (quill-delta) or its JSON form. */
export interface DeltaLike {
	ops: ReadonlyArray<QuillOpLike>;
}

/** Visits every string inside a value, however deeply nested in objects and arrays. */
const collectStrings = (value: unknown, found: Set<string>): void => {
	if (isBlobUrl(value)) found.add(value);
	else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, found));
	else if (value && typeof value === 'object')
		Object.values(value).forEach((v) => collectStrings(v, found));
};

/** Copies a value, swapping blob URLs found at any depth (e.g. an embed's media[].url). */
const swapDeep = (value: unknown, urlMap: ReadonlyMap<string, string>): unknown => {
	if (isBlobUrl(value)) return urlMap.get(value) ?? value;
	if (Array.isArray(value)) return value.map((v) => swapDeep(v, urlMap));
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swapDeep(v, urlMap)]));
	}
	return value;
};

/** All distinct blob: URLs in embeds (image/video/…, including nested media lists) and attributes. */
export function extractBlobUrls(delta: DeltaLike): string[] {
	const found = new Set<string>();
	for (const op of delta.ops) {
		if (op.insert && typeof op.insert === 'object') collectStrings(op.insert, found);
		if (op.attributes) collectStrings(op.attributes, found);
	}
	return [...found];
}

/** Returns a new plain delta with blob URLs replaced. Does not mutate the input. */
export function replaceBlobUrlsInDelta(
	delta: DeltaLike,
	urlMap: ReadonlyMap<string, string>
): DeltaLike {
	return {
		ops: delta.ops.map((op): QuillOpLike => {
			const next: QuillOpLike = { ...op };
			if (op.insert && typeof op.insert === 'object')
				next.insert = swapDeep(op.insert, urlMap) as Record<string, unknown>;
			if (op.attributes)
				next.attributes = swapDeep(op.attributes, urlMap) as Record<string, unknown>;
			return next;
		})
	};
}

/**
 * Replaces `blob:` preview URLs with their uploaded URLs in a string: a RichEditor's HTML
 * (`values[name]`) or its delta as JSON (`` values[`${name}_json`] ``) alike.
 */
export const replaceBlobUrls = (text: string, urlMap: ReadonlyMap<string, string>): string =>
	replaceBlobUrlsInHtml(text, urlMap);

/** For HTML output (e.g. `quill.getSemanticHTML()`). */
export function replaceBlobUrlsInHtml(html: string, urlMap: ReadonlyMap<string, string>): string {
	let out = html;
	for (const [blob, url] of urlMap) out = out.split(blob).join(url);
	return out;
}

/* ────────────────────────────────────────────────────────────────────────────
 * Low-level utilities
 * ──────────────────────────────────────────────────────────────────────────── */

/** PUT a blob with upload progress (fetch can't report upload progress; XHR can). */
function putBlob(
	url: string,
	body: Blob,
	headers: Record<string, string>,
	signal: AbortSignal | undefined,
	onProgress: (loaded: number) => void
): Promise<{ etag: string | null }> {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) {
			reject(new UploadError('Upload aborted', 'ABORTED'));
			return;
		}
		const xhr = new XMLHttpRequest();
		const onAbort = (): void => xhr.abort();
		const cleanup = (): void => signal?.removeEventListener('abort', onAbort);

		xhr.open('PUT', url);
		for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);

		xhr.upload.onprogress = (e): void => {
			if (e.lengthComputable) onProgress(e.loaded);
		};
		xhr.onload = (): void => {
			cleanup();
			if (xhr.status >= 200 && xhr.status < 300) {
				onProgress(body.size);
				resolve({ etag: xhr.getResponseHeader('ETag') });
				return;
			}
			const s3Code = /<Code>([^<]+)<\/Code>/.exec(xhr.responseText)?.[1];
			reject(
				new UploadError(
					`Storage rejected the upload (HTTP ${xhr.status}${s3Code ? `, ${s3Code}` : ''})`,
					'HTTP',
					{
						status: xhr.status,
						...(s3Code ? { serverCode: s3Code } : {}),
						retryable: xhr.status >= 500 || xhr.status === 408 || xhr.status === 429
					}
				)
			);
		};
		xhr.onerror = (): void => {
			cleanup();
			reject(new UploadError('Network error while uploading', 'NETWORK', { retryable: true }));
		};
		xhr.ontimeout = xhr.onerror;
		xhr.onabort = (): void => {
			cleanup();
			reject(new UploadError('Upload aborted', 'ABORTED'));
		};

		signal?.addEventListener('abort', onAbort, { once: true });
		xhr.send(body);
	});
}

async function readServerError(res: Response): Promise<UploadError> {
	let message = `Request failed with status ${res.status}`;
	let serverCode: string | undefined;
	try {
		const data = (await res.json()) as { error?: { code?: string; message?: string } };
		if (data.error?.message) message = data.error.message;
		serverCode = data.error?.code;
	} catch {
		/* non-JSON error body (proxy page, etc.) */
	}
	return new UploadError(message, 'SERVER', {
		status: res.status,
		...(serverCode ? { serverCode } : {}),
		retryable: res.status >= 500 || res.status === 429 || res.status === 408
	});
}

function toUploadError(e: unknown): UploadError {
	if (e instanceof UploadError) return e;
	if (e instanceof DOMException && e.name === 'AbortError') {
		return new UploadError('Upload aborted', 'ABORTED', { cause: e });
	}
	if (e instanceof TypeError) {
		// fetch() rejects with TypeError on network failure
		return new UploadError('Network error', 'NETWORK', { retryable: true, cause: e });
	}
	return new UploadError(e instanceof Error ? e.message : 'Unknown upload error', 'UNKNOWN', {
		cause: e
	});
}

async function withRetry<T>(
	fn: (attempt: number) => Promise<T>,
	o: { retries: number; baseDelayMs: number; signal?: AbortSignal }
): Promise<T> {
	for (let attempt = 0; ; attempt++) {
		try {
			return await fn(attempt);
		} catch (e) {
			const err = toUploadError(e);
			if (!err.retryable || attempt >= o.retries || o.signal?.aborted) throw err;
			const delay = o.baseDelayMs * 2 ** attempt * (0.5 + Math.random()); // exponential + jitter
			await sleep(delay, o.signal);
		}
	}
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) {
			reject(new UploadError('Upload aborted', 'ABORTED'));
			return;
		}
		const onAbort = (): void => {
			clearTimeout(t);
			reject(new UploadError('Upload aborted', 'ABORTED'));
		};
		const t = setTimeout(() => {
			signal?.removeEventListener('abort', onAbort);
			resolve();
		}, ms);
		signal?.addEventListener('abort', onAbort, { once: true });
	});
}

/** An AbortController that also aborts when `parent` does. */
function linkedController(parent: AbortSignal | undefined): AbortController {
	const c = new AbortController();
	if (parent) {
		if (parent.aborted) c.abort();
		else parent.addEventListener('abort', () => c.abort(), { once: true });
	}
	return c;
}

/**
 * Runs `worker` over `items` with bounded concurrency. Never rejects: returns the
 * collected errors. With failFast, no new items start after the first error.
 */
async function runPool<T>(
	items: readonly T[],
	limit: number,
	worker: (item: T) => Promise<void>,
	opts: { failFast: boolean; onError?: () => void }
): Promise<unknown[]> {
	const errors: unknown[] = [];
	let next = 0;
	let stopped = false;

	const lane = async (): Promise<void> => {
		while (!stopped && next < items.length) {
			const item = items[next++] as T;
			try {
				await worker(item);
			} catch (e) {
				errors.push(e);
				if (opts.failFast && !stopped) {
					stopped = true;
					opts.onError?.();
				}
			}
		}
	};

	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
	return errors;
}
