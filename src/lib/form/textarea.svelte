<script lang="ts">
	import { fieldBorder, fieldPlaceholder } from '$lib/form/common/field-style.js';
	import { fieldAria } from '$lib/form/common/field-aria.js';
	import { onMount } from 'svelte';
	import type { ClassValue, HTMLTextareaAttributes } from 'svelte/elements';
	import type { FormAction, FormErrors, FormValues, Validator } from '$lib/types.js';
	import FormField from './common/form-field.svelte';

	type Props = {
		errors: FormErrors;
		values: FormValues;
		form: FormAction;
		rows?: number;
		name: string;
		placeholder?: string;
		validations?: Validator[];
		label?: string;
		subText?: string;
		value?: string | number;
		labeless?: boolean;
		class?: ClassValue;
		onkeydown?: (e: KeyboardEvent) => void;
		/** What a browser may fill in, e.g. `'street-address'`. Defaults to `'off'`. */
		autocomplete?: HTMLTextareaAttributes['autocomplete'];
	};

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		placeholder = '',
		validations = [],
		label,
		value = '',
		subText,
		labeless = false,
		rows = 6,
		autocomplete = 'off',
		class: className,
		...rest
	}: Props = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let hasError = $derived(errors[name]);
	const aria = $derived(fieldAria(id, { subText, error: hasError, validations, own: rest }));

	onMount(() => {
		if (value) {
			values[name] = value;
		}
	});
</script>

<FormField {id} {...{ name, label, validations, labeless, subText, errors }}>
	<textarea
		{...rest}
		{id}
		{name}
		{placeholder}
		value={values[name]}
		{autocomplete}
		{...aria}
		{rows}
		class={[
			'textarea w-full rounded-box',
			fieldPlaceholder,
			className,
			hasError ? 'textarea-error' : fieldBorder
		]}
		{@attach form({ validateEvent: 'input', validations, label })}
	></textarea>
</FormField>
