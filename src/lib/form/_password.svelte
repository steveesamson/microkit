<script lang="ts">
	import { fieldBorder, fieldPlaceholder } from '$lib/form/common/field-style.js';
	import { fieldAria } from '$lib/form/common/field-aria.js';
	import { onMount } from 'svelte';
	import type { PasswordInputProps } from '$lib/types.js';
	import FormField from './common/form-field.svelte';
	import FieldIconOrButton from './common/field-icon-or-button.svelte';
	import Eye from '$lib/icons/eye.svelte';
	import EyeBlocked from '$lib/icons/eye-blocked.svelte';

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		placeholder = '',
		validations = [],
		label,
		value = '',
		labeless = false,
		subText,
		autocomplete = 'off',
		class: className
	}: Omit<PasswordInputProps, 'type'> = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let iconAfter = $state({
		Icon: Eye,
		size: 18,
		label: 'Show password',
		presentation: false
	});
	const oniconAfter = () => {
		iconAfter = {
			...iconAfter,
			Icon: iconAfter.Icon === Eye ? EyeBlocked : Eye,
			// Eye means hidden now, so the click shows it: the button then hides it.
			label: iconAfter.Icon === Eye ? 'Hide password' : 'Show password'
		};
	};

	let ftype = $derived(iconAfter.Icon === EyeBlocked ? 'text' : 'password');

	let hasError = $derived(errors[name]);
	const aria = $derived(fieldAria(id, { subText, error: hasError, validations }));
	onMount(() => {
		if (value) {
			values[name] = value;
		}
	});
</script>

<FormField {id} {...{ name, label, validations, labeless, subText, class: className }} {errors}>
	<label
		class={[
			'input input-field gap-0 overflow-hidden w-full',
			hasError ? 'input-error' : fieldBorder
		]}
	>
		<input
			type={ftype}
			{id}
			aria-labelledby={`${id}-label`}
			{name}
			{placeholder}
			value={values[name]}
			{autocomplete}
			{...aria}
			class={['input input-lg grow shadow-none', fieldPlaceholder]}
			{@attach form({ validateEvent: 'input', validations, label })}
		/>
		<FieldIconOrButton icon={iconAfter} action={oniconAfter} />
	</label>
</FormField>
