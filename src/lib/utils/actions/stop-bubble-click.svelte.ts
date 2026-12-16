const stopPropagation = (node: HTMLElement, onClickHandler?: (e?: MouseEvent) => void) => {
	const handler = (e: MouseEvent) => {
		e.stopImmediatePropagation();
		e.stopPropagation();
		if (onClickHandler) {
			onClickHandler(e);
		}
	};

	$effect(() => {
		node.addEventListener('mousedown', handler, false);
		return () => {
			node.removeEventListener('mousedown', handler, false);
		};
	});
};

export default stopPropagation;
