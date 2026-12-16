import Quill from 'quill';
import type { BlockEmbed as BlockEmbedBlot } from 'quill/blots/block.js';
import { events } from './codeEvents.js';
import type { EmbedableCode } from '$lib/types.js';

const BlockEmbed = Quill.import('blots/block/embed') as typeof BlockEmbedBlot;

class CodeBlock extends BlockEmbed {
	static blotName = 'code-block';
	static tagName = 'pre';
	static TAB = '  ';

	static create(value: EmbedableCode) {
		const node = super.create() as HTMLElement;
		const { id, language, body } = value;

		node.dataset.language = language;
		node.setAttribute('id', id);
		// attachCloseButton(node);

		const code = document.createElement('code');
		code.setAttribute('class', `lang-${language}`);
		code.setAttribute('spellcheck', 'false');
		code.innerHTML = body.trim();
		node.appendChild(code);
		node.addEventListener(
			'dblclick',
			() => {
				const { id, language, body } = CodeBlock.value(node);
				events.set({ id, language, body });
			},
			false
		);

		return node;
	}

	static value(domNode: HTMLElement) {
		const { language } = domNode.dataset;
		const id = domNode.getAttribute('id');
		const code = domNode.getElementsByTagName('code')[0];
		const body: string = code?.textContent || '';

		return { id, language, body };
	}
}

Quill.register('formats/code-block', CodeBlock);
