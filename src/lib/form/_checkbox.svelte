<script lang="ts" generics="T extends ChoiceItem">
	import { fieldBorder } from '$lib/form/common/field-style.js';
	import { onMount } from 'svelte';
	import type { ChoiceItem, CheckboxInputProps } from '$lib/types.js';
	import FormField from './common/form-field.svelte';

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		value,
		items,
		labelKey = 'label',
		valueKey = 'value',
		validations = [],
		label,
		inline = false,
		labeless = false,
		class: className,
		subText,
		onchange
	}: Omit<CheckboxInputProps<T>, 'type'> = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let hasError = $derived(errors[name]);

	onMount(() => {
		// The form keeps a checkbox group's value as the checked values joined by commas.
		const start = Array.isArray(value) ? value.join(',') : value;
		if (start) {
			values[name] = start;
		}
	});
</script>

<FormField
	{id}
	group
	{...{ name, label, validations, labeless, errors, subText }}
	class={[
		'rounded-box px-4 py-0! pt-1!',
		className,
		hasError ? 'border border-error' : fieldBorder
	]}
>
	<section class={[inline ? 'flex gap-8 items-center flex-wrap' : 'block']}>
		{#each items as item (item[valueKey])}
			<label class={['label mb-3', !inline && 'block']}>
				<input
					type="checkbox"
					{name}
					value={item[valueKey]}
					bind:group={values[name]}
					{onchange}
					use:form={{ validations, validateEvent: 'change', label }}
					class="checkbox checkbox-md bg-base-100 text-base-600"
				/>
				<span class="text-base-content/70">{item[labelKey]}</span>
			</label>
		{/each}
	</section>
</FormField>
