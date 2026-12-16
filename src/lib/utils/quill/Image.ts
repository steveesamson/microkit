import Quill from 'quill';
import type { BlockEmbed as BlockEmbedBlot } from 'quill/blots/block.js';
import type { EmbedableMedia } from '$lib/types.js';
import { readEmbed, writeEmbed } from './embed-data.js';

const BlockEmbed = Quill.import('blots/block/embed') as typeof BlockEmbedBlot;

/*
<figure id='' data-kind='image' data-media='[...]' data-caption=''></figure>
*/

class Image extends BlockEmbed {
	static blotName = 'image';
	static tagName = 'figure';

	static create(value: EmbedableMedia) {
		const node = super.create(value) as HTMLElement;
		writeEmbed(node, value, 'image');
		return node;
	}

	static value(node: HTMLElement): EmbedableMedia {
		return readEmbed(node);
	}
}

Quill.register(Image);
