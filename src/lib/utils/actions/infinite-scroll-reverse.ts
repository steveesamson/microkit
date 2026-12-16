const bindInfiniteScroll = (el: HTMLElement, cb: () => void, threshold = 0) => {
	const onScroll = () => {
		const { scrollTop } = el;

		if (scrollTop <= threshold) {
			cb();
		}
	};
	el.addEventListener('scroll', onScroll, false);
	return () => el.removeEventListener('scroll', onScroll, false);
};

export default bindInfiniteScroll;
