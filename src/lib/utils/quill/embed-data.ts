import type { EmbedableMedia, MediaKind, PreviewableMedia } from '$lib/types.js';

/*
<figure id='' data-kind='' data-media='[{"url":"","type":"file|url","kind":"","fileType":"","fileName":""}]' data-caption=''></figure>
*/

/** Writes an embed's id, kind, media list and caption onto its <figure>. */
export const writeEmbed = (node: HTMLElement, value: EmbedableMedia, kind: MediaKind) => {
	const { id, media = [], caption } = value;
	node.setAttribute('id', id);
	node.setAttribute('data-kind', kind);
	node.setAttribute('data-media', JSON.stringify(media));
	if (caption) {
		node.setAttribute('data-caption', caption);
	}
};

const parseMedia = (raw: string | null): PreviewableMedia[] => {
	if (!raw) return [];
	try {
		const parsed: unknown = JSON.parse(raw);
		return Array.isArray(parsed) ? (parsed as PreviewableMedia[]) : [];
	} catch {
		return [];
	}
};

/** Reads an embed back from the attributes written by writeEmbed. */
export const readEmbed = (node: HTMLElement): EmbedableMedia => {
	const caption = node.getAttribute('data-caption');
	return {
		id: node.getAttribute('id') ?? '',
		media: parseMedia(node.getAttribute('data-media')),
		...(caption ? { caption } : {})
	};
};

/** Whether a value is a `blob:` URL: a device file's local preview, not yet uploaded. */
export const isBlobUrl = (v: unknown): v is string =>
	typeof v === 'string' && v.startsWith('blob:');

/** The files (not links) in an editor's media embeds, by URL, from a Quill delta's ops. */
export const embeddedFiles = (
	ops: ReadonlyArray<{ insert?: unknown }>
): Map<string, PreviewableMedia> =>
	new Map(
		ops.flatMap((op): [string, PreviewableMedia][] => {
			const embed =
				op.insert && typeof op.insert === 'object' ? Object.values(op.insert)[0] : undefined;
			const media = (embed as Partial<EmbedableMedia> | undefined)?.media;
			return Array.isArray(media)
				? media
						.filter((m) => m?.type === 'file' && typeof m.url === 'string')
						.map((m): [string, PreviewableMedia] => [m.url, m])
				: [];
		})
	);

/** The URLs of the files (not links) in an editor's media embeds, from a Quill delta's ops. */
export const embeddedFileUrls = (ops: ReadonlyArray<{ insert?: unknown }>): Set<string> =>
	new Set(embeddedFiles(ops).keys());

/**
 * Follows the uploaded files in an editor's contents (a Quill delta's ops), to tell which have
 * been taken out. Give it the ops after every change: it returns the media items of uploaded files
 * it has seen that are not there any more, so the app can delete them. A file put back (say, by
 * undo) is no longer listed. Device files (`blob:` previews) are never listed: nothing was uploaded.
 */
export const trackRemovedUploads = () => {
	const uploaded = new Map<string, PreviewableMedia>();
	return (ops: ReadonlyArray<{ insert?: unknown }>): PreviewableMedia[] => {
		const present = embeddedFiles(ops);
		for (const [url, media] of present) if (!isBlobUrl(url)) uploaded.set(url, media);
		return [...uploaded.values()].filter((media) => !present.has(media.url));
	};
};
