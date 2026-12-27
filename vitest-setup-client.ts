import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// required for svelte5 + jsdom as jsdom does not support matchMedia
Object.defineProperty(window, 'matchMedia', {
	writable: true,
	enumerable: true,
	value: vi.fn().mockImplementation((query) => ({
		matches: false,
		media: query,
		onchange: null,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn()
	}))
});

// jsdom has no object URLs: hand out unique blob: URLs so media items can be told apart.
let objectUrlCount = 0;
URL.createObjectURL = vi.fn(() => `blob:test/${++objectUrlCount}`);
URL.revokeObjectURL = vi.fn();

// jsdom has no Web Animations, which Svelte's transitions run on: finish each one at once.
Element.prototype.animate = vi.fn(() => {
	const animation = { cancel: vi.fn(), currentTime: 0, onfinish: null as (() => void) | null };
	queueMicrotask(() => animation.onfinish?.());
	return animation as unknown as Animation;
});

// add more mocks here if you need them
