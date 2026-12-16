const watchIntersection = (
	parent: HTMLElement,
	child: HTMLElement,
	fn: (status: 'in' | 'out') => void
) => {
	/**
	 * Observes a container element for a TikTok embed and logs when it
	 * enters or leaves the viewport.
	 *
	 */

	// Options for the Intersection Observer, explicitly typed.
	const options: IntersectionObserverInit = {
		root: parent, // Use the viewport as the root
		rootMargin: '0px', // No margin around the root
		threshold: 0 // Trigger callback as soon as intersection changes (0.0 to 1.0)
	};

	/**
	 * The callback function executed when intersection changes.
	 * @param entries - An array of IntersectionObserverEntry objects.
	 */
	const handleIntersection: IntersectionObserverCallback = (
		entries: IntersectionObserverEntry[]
	): void => {
		entries.forEach((entry: IntersectionObserverEntry) => {
			if (entry.isIntersecting) {
				// --- Element is ON Screen ---
				fn('in');
			} else {
				// --- Element is OFF Screen ---
				fn('out');
			}
		});
	};

	// Create the observer instance with the typed callback and options.
	const observer: IntersectionObserver = new IntersectionObserver(handleIntersection, options);

	// Start observing the container element (we know it's not null here).
	observer.observe(child);
	return () => observer.unobserve(child);
};

export default watchIntersection;
