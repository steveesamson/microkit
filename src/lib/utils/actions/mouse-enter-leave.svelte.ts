const enterOrLeave = (node: HTMLElement, notify: (state: 'enter' | 'leave') => void) => {
	const onEnter = () => notify('enter');
	const onLeave = () => notify('leave');

	$effect(() => {
		node.addEventListener('mouseenter', onEnter, false);
		node.addEventListener('mouseleave', onLeave, false);

		return () => {
			node.removeEventListener('mouseenter', onEnter, false);
			node.removeEventListener('mouseleave', onLeave, false);
		};
	});
};

export default enterOrLeave;
