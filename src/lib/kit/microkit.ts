import microform, { type Params } from '@steveesamson/microform';
import { setKit } from './context.js';
import Form from './form.svelte';
import Input from './input.svelte';
import Select from './select.svelte';
import Textarea from './textarea.svelte';
import RichText from './rich-text.svelte';
import RichEditor from './rich-editor.svelte';
import FormButtons from './form-buttons.svelte';
import ReadOnly from '$lib/form/read-only.svelte';
import type { Microkit, MicrokitProps } from './types.js';

/**
 * microform() with the kit's components wired to it: fields inside <Form> need no `form`,
 * `values` or `errors`, and their `name` is checked against `data`'s keys.
 *
 * Call it while a component initialises (top level of its <script>), like setContext, and once
 * per component: a second form goes in a component of its own.
 */
export const microkit = <T extends Params>(props: MicrokitProps<T> = {}): Microkit<T> => {
	const kit = microform(props);
	const { form, values, errors, files, submit, sanity, reset } = kit;
	setKit({ form, values, errors, files, submit, sanity, reset });
	return {
		Form,
		Input: Input as unknown as Microkit<T>['Input'],
		Select: Select as unknown as Microkit<T>['Select'],
		Textarea: Textarea as Microkit<T>['Textarea'],
		RichText: RichText as Microkit<T>['RichText'],
		RichEditor: RichEditor as Microkit<T>['RichEditor'],
		ReadOnly,
		FormButtons,
		values,
		errors,
		sanity,
		reset: reset as Microkit<T>['reset'],
		files,
		field: form
	};
};
