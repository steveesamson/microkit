import elWidth from '$lib/utils/el-width.js';

const width = (node: HTMLElement, minSize: number = 360) => {
	const onResize = () => {
		const width = elWidth(node);
		const size = width <= minSize ? 'small' : 'medium';
		switch (size) {
			case 'small':
				node.classList.remove('medium');
				node.classList.add('small');
				break;
			case 'medium':
				node.classList.remove('small');
				node.classList.add('medium');
		}
	};
	$effect(() => {
		onResize();
		window.addEventListener('resize', onResize, false);
		return () => {
			window.removeEventListener('resize', onResize, false);
		};
	});
};

export default width;
