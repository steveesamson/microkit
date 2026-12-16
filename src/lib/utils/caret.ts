/**
 * @file get/set caret position and insert text
 * @author islishude
 * @license MIT
 */
type TextField = HTMLTextAreaElement | HTMLInputElement;
type CaretTarget = HTMLElement | TextField;

const isTextField = (el: CaretTarget): el is TextField =>
	el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement;

export class Caret {
	private target: CaretTarget;
	/**
	 * get/set caret position
	 * @param {CaretTarget} target - a textarea, input or contenteditable element
	 */
	constructor(target: CaretTarget) {
		this.target = target;
	}
	/**
	 * get caret position
	 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Range}
	 * @returns {number}
	 */
	getPos(): number {
		// for texterea/input element
		if (isTextField(this.target)) {
			return this.target.selectionStart ?? 0;
		}
		// for contentedit field
		this.target.focus();
		const selection = document.getSelection();
		if (!selection || selection.rangeCount === 0) return 0;
		const _range = selection.getRangeAt(0);
		const range = _range.cloneRange();
		range.selectNodeContents(this.target);
		range.setEnd(_range.endContainer, _range.endOffset);
		return range.toString().length;
	}

	/**
	 * set caret position
	 * @param {number} pos - caret position
	 */
	setPos(pos: number) {
		this.target.focus();
		// for texterea/input element
		if (isTextField(this.target)) {
			this.target.setSelectionRange(pos, pos);
			return;
		}
		// for contentedit field
		document.getSelection()?.collapse(this.target, pos);
	}
}

/**
 * insert text or orther to editor
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/execCommand
 * @module Editor
 */
export class Editor {
	/**
	 * @param {string} content - your insert text
	 * @returns {boolean}
	 */
	insertText(content: string): boolean {
		return document.execCommand('insertText', false, content);
	}
}
