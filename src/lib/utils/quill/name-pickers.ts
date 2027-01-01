/**
 * Quill draws a list of its own in place of each <select> in the toolbar, and writes its words with
 * CSS only. This gives them to screen readers too: the list is named by the select's aria-label and
 * what is chosen, and each item by its heading level.
 */
export const namePickers = (toolbar: HTMLElement) => {
	const nameOf = (el: Element) => {
		const level = el.getAttribute('data-value');
		return level ? `heading ${level}` : 'normal';
	};
	for (const select of toolbar.querySelectorAll('select.ql-header')) {
		const picker = select.previousElementSibling;
		const label = picker?.querySelector('.ql-picker-label');
		const tell = () =>
			label?.setAttribute('aria-label', `${select.getAttribute('aria-label')}: ${nameOf(label)}`);
		for (const item of picker?.querySelectorAll('.ql-picker-item') ?? [])
			item.setAttribute('aria-label', nameOf(item));
		tell();
		// It goes with the label, so nothing has to stop it.
		if (label) new MutationObserver(tell).observe(label, { attributeFilter: ['data-value'] });
	}
};
