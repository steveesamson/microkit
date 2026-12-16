export const toggleScroll = (open: boolean) => {
	document.body.classList[open ? 'add' : 'remove']('frozen');
};
type Freeze = (() => void) | undefined;

export const freezeParent = (node: HTMLElement): Freeze => {
	const parentElement = node.parentElement;
	if (parentElement) {
		parentElement.classList.add('frozen');
		return () => parentElement.classList.remove('frozen');
	}
};
