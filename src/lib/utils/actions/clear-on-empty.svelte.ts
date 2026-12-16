const clearOnEmpty = (node: HTMLElement, fn?: () => void) => {
	$effect(() => {
		const onKeyup = () => {
			const text = node.textContent;
			if (!text) {
				node.innerHTML = '';
			}
			if (fn) {
				fn();
			}
		};
		node.addEventListener('keyup', onKeyup, false);
		return () => node.removeEventListener('keyup', onKeyup, false);
	});
};

export default clearOnEmpty;
