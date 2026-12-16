import { targetFrom } from '../events.js';

const clickOutside = (node: HTMLElement, onOut: () => void) => {
	const onMouseDown = (e: MouseEvent) => {
		const target = targetFrom(e);
		if (!node.contains(target)) {
			onOut();
		}
	};

	$effect(() => {
		document.addEventListener('mousedown', onMouseDown, false);
		return () => {
			document.removeEventListener('mousedown', onMouseDown, false);
		};
	});
};

export default clickOutside;
