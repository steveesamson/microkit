<script lang="ts" generics="T extends ChoiceItem = ChoiceItem">
	import { fieldBorder } from '$lib/form/common/field-style.js';
	import { onMount } from 'svelte';
	import type { ChoiceItem, SelectProps } from '$lib/types.js';
	import FormField from './common/form-field.svelte';

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		placeholder = '',
		validations = [],
		label,
		value,
		labeless = false,
		subText,
		items,
		valueKey = 'value',
		labelKey = 'label',
		class: className = ''
	}: SelectProps<T> = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let hasError = $derived(errors[name]);
	let select: HTMLSelectElement;

	onMount(() => {
		if (!select) return;
		if (value) {
			values[name] = value;
		}
		return form({ validateEvent: 'change', validations, label })(select);
	});
</script>

<FormField {id} {...{ name, label, validations, labeless, subText, errors }}>
	<select
		{name}
		{id}
		value={values[name]}
		bind:this={select}
		class={['select w-full rounded-md', className, hasError ? 'select-error' : fieldBorder]}
	>
		<option value="" selected>{placeholder}</option>
		{#each items as item (item[valueKey])}
			<option class="text-base-content" value={item[valueKey]}>{item[labelKey]}</option>
		{/each}
	</select>
</FormField>

<style>
	select:has(option[value='']:checked) {
		color: #6a7181;
	}
</style>
