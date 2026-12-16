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
