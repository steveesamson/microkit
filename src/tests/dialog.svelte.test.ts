import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import PageWithDialogs from './page-with-dialogs.svelte';

const pages = () => screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent);

describe('Dialog and Prompt', () => {
	it('do not hold up the page they are on when it is left', async () => {
		// An animation that is still running, where vitest-setup-client.ts finishes each one at once.
		vi.spyOn(Element.prototype, 'animate').mockImplementation(
			() => ({ cancel: vi.fn(), currentTime: 0, onfinish: null }) as unknown as Animation
		);
		const { container } = render(PageWithDialogs);
		expect(container.querySelectorAll('dialog')).toHaveLength(2);

		await fireEvent.click(screen.getByText('Go to settings'));

		expect(pages()).toEqual(['Settings']);
		expect(container.querySelectorAll('dialog')).toHaveLength(0);
	});
});
