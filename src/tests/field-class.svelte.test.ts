import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import FormField from '$lib/form/common/form-field.svelte';
import KitFieldClass from './kit-field-class.svelte';

/** microform validates asynchronously: give it a moment after each change. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

const fieldset = (control: HTMLElement) => control.closest('fieldset')!;

describe("a field's classes", () => {
	it('have its name only behind a prefix, clear of daisyUI and Tailwind classes', () => {
		render(KitFieldClass);
		const { classList } = fieldset(screen.getByRole('combobox'));
		expect(classList.contains('name_status')).toBe(true);
		expect(classList.contains('status')).toBe(false);
	});

	it('have no prefix alone when the field has no name', () => {
		const children = createRawSnippet(() => ({ render: () => '<input />' }));
		render(FormField, { children });
		const { classList } = fieldset(screen.getByRole('textbox'));
		expect(classList.contains('form-field')).toBe(true);
		expect([...classList].filter((name) => name.startsWith('name_'))).toEqual([]);
	});

	it('include the class given to a password', () => {
		render(KitFieldClass);
		const { classList } = fieldset(screen.getByLabelText('Password', { selector: 'input' }));
		expect(classList.contains('my-password')).toBe(true);
		expect(classList.contains('name_password')).toBe(true);
	});
});

describe('a field named status', () => {
	it('shows its label and its error', async () => {
		render(KitFieldClass);
		await settle();
		const select = screen.getByRole('combobox', { name: /progress/i });
		expect(screen.getByText('Progress')).toBeTruthy();
		await fireEvent.change(select, { target: { value: '' } });
		await settle();
		expect(screen.getByText(/progress is mandatory/i)).toBeTruthy();
	});
});
