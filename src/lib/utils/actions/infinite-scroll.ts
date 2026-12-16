const bindInfiniteScroll = (el: HTMLElement, cb: () => void, threshold = 0) => {
	const onScroll = () => {
		const { scrollTop, clientHeight, scrollHeight } = el;

		const offset = scrollHeight - scrollTop - clientHeight;
		if (offset <= threshold) {
			cb();
		}
	};

	el.addEventListener('scroll', onScroll, false);
	return () => el.removeEventListener('scroll', onScroll, false);
};

export default bindInfiniteScroll;
