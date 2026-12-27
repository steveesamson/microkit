import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { tick } from 'svelte';
import { useEvents } from 'svesta';
import { Toast, type ToastEvent } from '$lib/index.js';
import ToastNoRunes from './toast-no-runes.svelte';

// svesta keeps one event per name: a name per test keeps them apart.
let count = 0;
const setup = () => {
	// A real svesta event, type-checked against ToastEvent, so a change in svesta's shape is caught.
	const toast = useEvents<string>(`toast-${++count}`);
	return { toast, ...render(Toast, { toast }) };
};

const shown = () => screen.queryByRole('button');

describe('Toast', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	it('shows nothing until the event has a message', () => {
		setup();
		expect(shown()).toBeNull();
	});

	it('shows a value as a success', async () => {
		const { toast } = setup();
		toast.value = 'Saved';
		await tick();
		expect(shown()?.textContent?.trim()).toBe('Saved');
		expect(shown()?.classList.contains('alert-success')).toBe(true);
		expect(shown()?.parentElement?.getAttribute('aria-live')).toBe('polite');
	});

	it('shows an error as an error', async () => {
		const { toast } = setup();
		toast.error = 'Not saved';
		await tick();
		expect(shown()?.textContent?.trim()).toBe('Not saved');
		expect(shown()?.classList.contains('alert-error')).toBe(true);
		expect(shown()?.parentElement?.getAttribute('aria-live')).toBe('assertive');
	});

	it('keeps a message set by a parent without runes', async () => {
		render(ToastNoRunes);
		await fireEvent.click(screen.getByText('Save'));
		await tick();
		expect(screen.getByTitle('Dismiss').textContent?.trim()).toBe('Saved');
	});

	it('clears the event when clicked', async () => {
		const { toast } = setup();
		toast.value = 'Saved';
		await tick();
		await fireEvent.click(shown()!);
		expect(toast.value).toBeUndefined();
		await waitFor(() => expect(shown()).toBeNull());
	});

	it('clears the event after 10 seconds', async () => {
		const { toast } = setup();
		toast.error = 'Not saved';
		await tick();
		vi.advanceTimersByTime(9999);
		expect(toast.error).toBe('Not saved');
		vi.advanceTimersByTime(1);
		expect(toast.error).toBeUndefined();
	});

	it.each(['Saved again', 'Saved'])(
		'gives a message set while one is showing its own 10 seconds (%s)',
		async (next) => {
			const { toast } = setup();
			toast.value = 'Saved';
			await tick();
			vi.advanceTimersByTime(6000);
			toast.value = next;
			await tick();
			vi.advanceTimersByTime(6000);
			expect(toast.value).toBe(next);
			expect(shown()?.textContent?.trim()).toBe(next);
			vi.advanceTimersByTime(4000);
			expect(toast.value).toBeUndefined();
		}
	);

	it('takes any reactive object with the shape of ToastEvent', async () => {
		class AppToast implements ToastEvent {
			value = $state<string>();
			error = $state<string>();
			clear() {
				this.value = undefined;
				this.error = undefined;
			}
		}
		const toast = new AppToast();
		render(Toast, { toast });
		toast.value = 'Saved';
		await tick();
		expect(shown()?.textContent?.trim()).toBe('Saved');
		await fireEvent.click(shown()!);
		expect(toast.value).toBeUndefined();
	});

	it('clears the event when unmounted', async () => {
		const { toast, unmount } = setup();
		toast.value = 'Saved';
		await tick();
		unmount();
		expect(toast.value).toBeUndefined();
	});
});
