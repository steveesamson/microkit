<script lang="ts">
	import { onMount } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import FormField from './common/form-field.svelte';
	import { fieldAria } from './common/field-aria.js';
	import AutoGrow from './common/auto-grow.svelte';
	import type { FormAction, FormErrors, FormValues, Validator } from '$lib/types.js';

	type Props = {
		errors: FormErrors;
		values: FormValues;
		form: FormAction;
		name: string;
		placeholder?: string;
		validations?: Validator[];
		label?: string;
		value?: string | number;
		labeless?: boolean;
		subText?: string;
		class?: ClassValue;
	};

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		placeholder = '',
		subText,
		validations = [],
		label,
		value = '',
		labeless = false,
		class: className = ''
	}: Props = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let html: string = $state('');
	let editor: HTMLElement | undefined = $state();
	let hasError = $derived(errors[name]);
	const aria = $derived(fieldAria(id, { subText, error: hasError, validations }));
	onMount(() => {
		html = value || values[name] || '';
		// Registered here, once html is set; the cleanup unregisters it.
		return form({ name, validations, html: true, validateEvent: 'input', label })(
			editor as HTMLDivElement
		);
	});
</script>

<FormField {id} {...{ name, label, validations, labeless, errors, subText }}>
	<AutoGrow {id} {...{ name, html, placeholder, class: className, hasError, aria }} bind:editor />
</FormField>
