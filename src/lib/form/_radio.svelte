<script lang="ts" generics="T extends ChoiceItem">
	import { choiceBorder, fieldBorder } from '$lib/form/common/field-style.js';
	import { onMount } from 'svelte';
	import type { ChoiceItem, RadioInputProps } from '$lib/types.js';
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
	}: Omit<RadioInputProps<T>, 'type'> = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let hasError = $derived(errors[name]);

	onMount(() => {
		if (value) {
			values[name] = value;
		}
	});
</script>

<FormField
	{id}
	group="radiogroup"
	{...{ name, label, validations, labeless, errors, subText }}
	class={[
		// Without a label, the group sits bare: no box around the choices.
		labeless
			? 'p-0!'
			: ['rounded-box px-4 py-0! pt-1!', hasError ? 'border border-error' : fieldBorder],
		className
	]}
>
	<!-- Boxed, each option's bottom margin pads the box. Bare, a gap spaces the rows instead,
		 so nothing trails the last one. -->
	<section
		class={[
			inline ? 'flex gap-x-8 items-center flex-wrap' : labeless ? 'flex flex-col' : 'block',
			labeless ? 'gap-y-3' : inline && 'gap-y-2'
		]}
	>
		{#each items as item (item[valueKey])}
			<label
				class={['label flex flex-row items-center gap-x-3 whitespace-normal', !labeless && 'mb-3']}
			>
				<input
					type="radio"
					{name}
					value={item[valueKey]}
					bind:group={values[name]}
					{onchange}
					{@attach form({ validations, validateEvent: 'change', label })}
					class={['radio radio-md shrink-0 bg-base-100 text-base-content/60', choiceBorder]}
				/>
				<span class="text-base-content/70">{item[labelKey]}</span>
			</label>
		{/each}
	</section>
</FormField>
