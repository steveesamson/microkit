import { extensionOf } from '@steveesamson/microform';
import type { PreviewableMedia } from '$lib/types.js';
import { getVideoId, parseLink } from './media.svelte.js';

/** A lone http(s) link: the scheme spelled out, nothing around it. */
const HTTP_LINK = /^https?:\/\/\S+$/i;

/** The rich editor's media blots a link can become. */
export type MediaBlot = 'video' | 'image' | 'document';

/** A link worked out as media: which blot shows it, and its item for the blot's media list. */
export type LinkedMedia = {
	blot: MediaBlot;
	media: PreviewableMedia;
};

/** Images a browser can show from a link. */
const IMAGE_EXTENSIONS = new Set([
	'jpg',
	'jpeg',
	'png',
	'gif',
	'webp',
	'bmp',
	'svg',
	'avif',
	'ico'
]);

/** Documents worth showing as a file to open or download rather than as a plain link. */
const DOCUMENT_EXTENSIONS = new Set([
	'pdf',
	'doc',
	'docx',
	'xls',
	'xlsx',
	'ppt',
	'pptx',
	'odt',
	'ods',
	'odp',
	'rtf',
	'txt',
	'csv',
	'md'
]);

/** The last part of a URL's path, decoded: "Q3%20report.pdf" reads "Q3 report.pdf". */
const fileNameOf = (url: URL) => {
	const last = url.pathname.slice(url.pathname.lastIndexOf('/') + 1);
	try {
		return decodeURIComponent(last);
	} catch {
		return last;
	}
};

/**
 * Works out whether some text is a single link to media the editor can embed: a video from
 * YouTube, Vimeo, TikTok, Facebook or Instagram, an image file, or a document file.
 * Only a lone http(s) link with nothing around it counts, so pasting a sentence, or a bare
 * name like "notes.txt", stays text.
 */
export const mediaFromURL = (text: string): LinkedMedia | undefined => {
	const link = text.trim();
	const url = HTTP_LINK.test(link) ? parseLink(link) : undefined;
	if (!url) return;
	const href = url.href;

	const { vid, type } = getVideoId(href);
	if (vid && type) {
		return {
			blot: 'video',
			media: { url: href, type: 'url', kind: 'video', fileType: type }
		};
	}

	const ext = extensionOf(url.pathname);
	if (IMAGE_EXTENSIONS.has(ext)) {
		return {
			blot: 'image',
			media: { url: href, type: 'url', kind: 'image', fileType: ext }
		};
	}
	if (DOCUMENT_EXTENSIONS.has(ext)) {
		return {
			blot: 'document',
			media: { url: href, type: 'url', kind: 'doc', fileType: ext, fileName: fileNameOf(url) }
		};
	}
};

/**
 * One piece of a pasted list of links: an embed, or a link that stays text. `before` is what
 * was pasted between that link and the one before it (", " or a line break, say), to keep
 * between them when both stay text.
 */
export type PastePart =
	{ blot: MediaBlot; media: PreviewableMedia[] } | { link: string; before: string };

export type PasteOptions = {
	/** Whether the editor has this blot's tool. A link for a missing tool stays text. */
	enabled: (blot: MediaBlot) => boolean;
	/** Whether this blot's embed takes several items, so links in a row can share one. */
	multiple: (blot: MediaBlot) => boolean;
};

/**
 * Plans the paste of one or more links, separated by spaces, line breaks, commas or semicolons,
 * in their order.
 * Media links become embeds: documents in a row share one embed, images in a row share one
 * when their tool takes several, and each video gets its own (a video embed plays one). Links that are
 * not media, or whose tool is off, stay where they were, as links. Undefined when the paste
 * has anything but links, so it is left to the editor's own paste.
 */
export const planPaste = (text: string, options: PasteOptions): PastePart[] | undefined => {
	const links: { link: string; before: string }[] = [];
	let end = 0;
	for (const match of text.matchAll(/\S+/g)) {
		// "a, b" and "a; b" list links too: a comma or semicolon that ends a link is not part of it.
		const link = match[0].replace(/[,;]+$/, '');
		const start = match.index;
		if (link) links.push({ link, before: text.slice(end, start).replace(/\r\n?/g, '\n') });
		end = start + link.length;
	}
	if (!links.length || !links.every(({ link }) => HTTP_LINK.test(link))) return;

	const parts: PastePart[] = [];
	for (const { link, before } of links) {
		const linked = mediaFromURL(link);
		if (!linked || !options.enabled(linked.blot)) {
			parts.push({ link, before: parts.length ? before : '' });
			continue;
		}
		const last = parts.at(-1);
		// Documents pasted together always share one embed, which lays them out as a group.
		// Images share one (a grid) only when their tool takes several; videos never do.
		const joins =
			last &&
			'blot' in last &&
			last.blot === linked.blot &&
			(linked.blot === 'document' || (linked.blot === 'image' && options.multiple('image')));
		if (!joins) {
			parts.push({ blot: linked.blot, media: [linked.media] });
		} else if (!last.media.some((m) => m.url === linked.media.url)) {
			last.media.push(linked.media);
		}
	}
	return parts;
};
