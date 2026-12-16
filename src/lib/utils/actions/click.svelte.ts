const click = (node: HTMLElement, onClick: (e: MouseEvent) => void) => {
	$effect(() => {
		if (onClick) {
			node.setAttribute('tabindex', '0');
			node.addEventListener('click', onClick, false);
		}
		return () => {
			node.removeEventListener('click', onClick, false);
		};
	});
};

export default click;
