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

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const type = async (value: string) => {
	await fireEvent.input(controls.email(), { target: { value } });
	await settle();
};
/** Collects what the live regions say, which is gone from them soon after. */
const listen = () => {
	const all: string[] = [];
	new MutationObserver(() => {
		for (const region of document.querySelectorAll('[aria-live]')) {
			const words = region.textContent!.trim();
			if (words && words !== all.at(-1)) all.push(words);
			else if (!words && all.at(-1) !== '') all.push('');
		}
	}).observe(document.body, { subtree: true, childList: true, characterData: true });
	return () => all.filter(Boolean);
};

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

	it('is not valid, and is described by its error, while it has one', async () => {
		await setup();
		expect(controls.email()).not.toHaveAttribute('aria-invalid');
		await type('ada');
		const error = screen.getByText(/valid email/i);
		expect(controls.email()).toHaveAttribute('aria-invalid', 'true');
		expect(controls.email()).toHaveAccessibleDescription(
			expect.stringContaining(error.textContent!.trim())
		);

		await type('ada@example.com');
		expect(screen.queryByText(/valid email/i)).toBeNull();
		expect(controls.email()).not.toHaveAttribute('aria-invalid');
		expect(controls.email()).toHaveAccessibleDescription('Mine Hint of email');
	});

	it('announces its error once the typing stops, and once only', async () => {
		await setup();
		const said = listen();
		for (const words of ['a', 'ad', 'ada']) {
			await type(words);
			await pause(600);
		}
		expect(said()).toEqual([]);
		await pause(600);
		expect(said()).toEqual(['Email should be a valid email.']);
		await type('ada@');
		await pause(1500);
		expect(said()).toHaveLength(1);

		// Put right and wrong again, it is told again.
		await type('ada@example.com');
		await type('ada@');
		await pause(1500);
		expect(said()).toHaveLength(2);
	}, 10_000);

	it('announces its error at once when it is left', async () => {
		await setup();
		const said = listen();
		await type('ada');
		await fireEvent.focusOut(controls.email());
		await settle();
		expect(said()).toEqual(['Email should be a valid email.']);
	});

	it('has its error in the page once, but for the moment it is announced', async () => {
		await setup();
		await type('ada');
		expect(screen.getAllByText(/valid email/i)).toHaveLength(1);
		await pause(1200);
		await pause(2200);
		expect(screen.getAllByText(/valid email/i)).toHaveLength(1);
	}, 10_000);

	it('keeps what the app itself says of it', async () => {
		const own = { 'aria-invalid': 'true', 'aria-required': 'true', 'aria-describedby': 'mine' };
		render(KitAccessibility, { own });
		await settle();
		expect(controls.email()).toHaveAttribute('aria-invalid', 'true');
		expect(controls.about()).toHaveAttribute('aria-invalid', 'true');
		expect(controls.about()).toHaveAccessibleDescription('Mine Hint of about');
	});

	it('marks a group that has an error', async () => {
		await setup();
		const [box] = screen.getAllByRole('checkbox');
		await fireEvent.click(box);
		await settle();
		await fireEvent.click(box);
		await settle();
		expect(controls.days()).toHaveAccessibleDescription(
			expect.stringMatching(/days is mandatory/i)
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
	const submit = () => screen.getByRole('button', { name: /^(Save|Saving)$/ });

	it('keeps the submit button, and the keyboard on it, while busy', async () => {
		const onsubmit = vi.fn();
		const { rerender } = await setup({ onsubmit, ok: true });
		const button = submit();
		button.focus();
		const said = listen();
		await rerender({ busy: true });
		expect(document.activeElement).toBe(button);
		expect(button).toHaveAccessibleName('Saving');
		expect(button).toHaveAttribute('aria-disabled', 'true');
		expect(button).toBeEnabled();
		expect(screen.getAllByText('Saving')).toHaveLength(1);
		await pause(300);
		expect(said()).toEqual(['Saving']);
		await fireEvent.click(button);
		await settle();
		expect(onsubmit).not.toHaveBeenCalled();
	});

	it('keeps the keyboard when the form is not valid any more after it', async () => {
		const onsubmit = vi.fn();
		const { rerender } = await setup({ onsubmit, ok: true });
		const button = submit();
		button.focus();
		await rerender({ busy: true });
		await rerender({ busy: false, ok: false });
		expect(document.activeElement).toBe(button);
		expect(button).toBeEnabled();
		expect(button).toHaveAttribute('aria-disabled', 'true');
		await fireEvent.click(button);
		expect(onsubmit).not.toHaveBeenCalled();
		button.blur();
		await settle();
		expect(button).toBeDisabled();
		expect(button).not.toHaveAttribute('aria-disabled');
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
