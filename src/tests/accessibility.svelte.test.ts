import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { useEvents } from 'svesta';
import { Dialog, ImageGallery, Prompt, Toast } from '$lib/index.js';
import KitAccessibility from './kit-accessibility.svelte';

/** microform validates asynchronously: give it a moment after each change. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
const text = (words: string) => createRawSnippet(() => ({ render: () => `<span>${words}</span>` }));

/** Each field's control, or the group that holds its choices. */
const controls = {
	email: () => screen.getByRole('textbox', { name: /^email/i }),
	secret: () => screen.getByLabelText(/^secret/i, { selector: 'input' }),
	country: () => screen.getByRole('combobox', { name: /country/i }),
	about: () => screen.getByRole('textbox', { name: /about/i }),
	story: () => screen.getByRole('textbox', { name: /story/i }),
	article: () => screen.getByRole('textbox', { name: /article/i }),
	plan: () => screen.getByRole('radiogroup', { name: /plan/i }),
	days: () => screen.getByRole('group', { name: /days/i }),
	paper: () => screen.getByRole('button', { name: /paper/i })
};
type Field = keyof typeof controls;
const fields = Object.keys(controls) as Field[];

const setup = async (props = {}) => {
	const view = render(KitAccessibility, props);
	await settle();
	return view;
};

describe('a field', () => {
	it.each(fields)('is described by its hint (%s)', async (field) => {
		await setup();
		expect(controls[field]()).toHaveAccessibleDescription(
			expect.stringContaining(`Hint of ${field}`)
		);
	});

	it.each(fields)('says that it is required (%s)', async (field) => {
		await setup();
		// A group of checkboxes and a button cannot have aria-required: their description says it.
		if (field === 'days' || field === 'paper') {
			expect(controls[field]()).not.toHaveAttribute('aria-required');
			expect(controls[field]()).toHaveAccessibleDescription(expect.stringContaining('Required'));
		} else {
			expect(controls[field]()).toHaveAttribute('aria-required', 'true');
		}
	});

	it('announces its error and is described by it', async () => {
		await setup();
		expect(controls.email()).not.toHaveAttribute('aria-invalid');
		await fireEvent.input(controls.email(), { target: { value: 'ada' } });
		await settle();
		const error = screen.getByRole('alert');
		expect(error).toHaveTextContent(/valid email/i);
		expect(controls.email()).toHaveAttribute('aria-invalid', 'true');
		expect(controls.email()).toHaveAccessibleDescription(
			expect.stringContaining(error.textContent!.trim())
		);

		await fireEvent.input(controls.email(), { target: { value: 'ada@example.com' } });
		await settle();
		expect(screen.queryByRole('alert')).toBeNull();
		expect(controls.email()).not.toHaveAttribute('aria-invalid');
		expect(controls.email()).toHaveAccessibleDescription('Mine Hint of email');
	});

	it('marks a group that has an error', async () => {
		await setup();
		const [box] = screen.getAllByRole('checkbox');
		await fireEvent.click(box);
		await settle();
		await fireEvent.click(box);
		await settle();
		expect(controls.days()).toHaveAccessibleDescription(
			expect.stringContaining(screen.getByRole('alert').textContent!.trim())
		);
		for (const each of screen.getAllByRole('checkbox'))
			expect(each).toHaveAttribute('aria-invalid', 'true');
	});

	it('read-only, is described by its hint', async () => {
		await setup();
		expect(screen.getByRole('textbox', { name: 'Code' })).toHaveAccessibleDescription(
			'Hint of code'
		);
	});

	it('with an editor names its list of text styles', async () => {
		await setup();
		expect(screen.getByRole('button', { name: 'text style: normal' })).toBeTruthy();
		const [item] = document.querySelectorAll('.ql-picker-item[data-value="2"]');
		expect(item).toHaveAccessibleName('heading 2');
		await fireEvent.click(item);
		await settle();
		expect(screen.getByRole('button', { name: 'text style: heading 2' })).toBeTruthy();
	});

	it('takes autocomplete', async () => {
		await setup();
		expect(controls.email()).toHaveAttribute('autocomplete', 'email');
		expect(controls.secret()).toHaveAttribute('autocomplete', 'new-password');
		expect(controls.country()).toHaveAttribute('autocomplete', 'country');
		expect(controls.about()).toHaveAttribute('autocomplete', 'street-address');
	});

	it('for files has the types it shows in its name', async () => {
		await setup();
		const name = controls.paper().textContent!.replace(/\s+/g, ' ').trim();
		expect(name).toMatch(/pdf/i);
		expect(controls.paper()).toHaveAccessibleName(expect.stringContaining(name));
	});
});

describe('FormButtons', () => {
	it('keeps the submit button, and the keyboard on it, while busy', async () => {
		const onsubmit = vi.fn();
		const { rerender } = await setup({ onsubmit });
		const button = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
		button.disabled = false;
		button.focus();
		await rerender({ busy: true });
		expect(document.activeElement).toBe(button);
		expect(button).toHaveAccessibleName('Saving');
		expect(button).toHaveAttribute('aria-disabled', 'true');
		expect(button.disabled).toBe(false);
		expect(screen.getByRole('status')).toHaveTextContent('Saving');
		await fireEvent.click(button);
		await settle();
		expect(onsubmit).not.toHaveBeenCalled();
		await rerender({ busy: false });
		expect(screen.getByRole('status').textContent).toBe('');
	});
});

describe('a dialog', () => {
	it('is named by its title', () => {
		render(Dialog, { title: 'Invite someone', show: true, onclose: () => {}, children: text('x') });
		expect(screen.getByRole('dialog')).toHaveAccessibleName('Invite someone');
	});

	it('that asks is named by its title and described by its words', () => {
		render(Prompt, {
			title: 'Delete it?',
			show: true,
			onyes: () => {},
			onno: () => {},
			children: text('It is gone for good.')
		});
		expect(screen.getByRole('dialog')).toHaveAccessibleName('Delete it?');
		expect(screen.getByRole('dialog')).toHaveAccessibleDescription('It is gone for good.');
		expect(screen.getByRole('heading', { name: 'Delete it?' })).toBeTruthy();
	});
});

describe('ImageGallery', () => {
	const image = (n: number, alt?: string) =>
		({ url: `/${n}.png`, type: 'url', kind: 'image', fileType: 'png', alt }) as const;

	// jsdom lays nothing out, so it cannot scroll.
	beforeEach(() => void (Element.prototype.scrollIntoView = vi.fn()));

	it("reads each image's own text", () => {
		render(ImageGallery, {
			media: [image(1, 'A sine wave'), image(2)],
			show: true,
			onclose: () => {}
		});
		expect(screen.getByRole('img', { name: 'A sine wave' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Show image 1 of 2: A sine wave' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Show image 2 of 2' })).toBeTruthy();
	});
});

describe('Toast', () => {
	beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
	afterEach(() => void vi.useRealTimers());

	it.each([
		['the mouse', 'mouseEnter', 'mouseLeave'],
		['the keyboard', 'focusIn', 'focusOut']
	] as const)('waits while %s is on it', async (_, enter, leave) => {
		const toast = useEvents<string>(`held-${enter}`);
		render(Toast, { toast });
		toast.value = 'Saved';
		await tick();
		vi.advanceTimersByTime(9000);
		await fireEvent[enter](screen.getByRole('button'));
		vi.advanceTimersByTime(60000);
		expect(toast.value).toBe('Saved');
		await fireEvent[leave](screen.getByRole('button'));
		vi.advanceTimersByTime(10000);
		expect(toast.value).toBeUndefined();
	});

	it('keeps an error until it is closed, when asked to', async () => {
		const toast = useEvents<string>('kept');
		render(Toast, { toast, keepErrors: true });
		toast.error = 'Not saved';
		await tick();
		vi.advanceTimersByTime(60000);
		expect(toast.error).toBe('Not saved');
		await fireEvent.click(screen.getByRole('button'));
		expect(toast.error).toBeUndefined();
	});
});
