import Quill from 'quill';
import type { BlockEmbed as BlockEmbedBlot } from 'quill/blots/block.js';
import type { EmbedableMedia } from '$lib/types.js';
import { readEmbed, writeEmbed } from './embed-data.js';

const BlockEmbed = Quill.import('blots/block/embed') as typeof BlockEmbedBlot;

class Document extends BlockEmbed {
	static tagName = 'figure';
	static blotName = 'document';
	static className = 'docList';

	static create(value: EmbedableMedia) {
		const node = super.create(value) as HTMLElement;
		writeEmbed(node, value, 'doc');
		return node;
	}

	static value(node: HTMLElement): EmbedableMedia {
		return readEmbed(node);
	}
}

Quill.register(Document);
