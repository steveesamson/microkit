<script lang="ts" generics="T extends ChoiceItem">
	import { choiceBorder, fieldBorder } from '$lib/form/common/field-style.js';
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
	// bind:group needs a list. Given the form's text it searches inside it, so "-14" also ticked 1.
	const checked = {
		get values(): string[] {
			return String(values[name] ?? '')
				.split(',')
				.filter(Boolean);
		},
		set values(next: string[]) {
			values[name] = next.join(',');
		}
	};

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
	saysRequired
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
					type="checkbox"
					{name}
					value={String(item[valueKey])}
					bind:group={checked.values}
					{onchange}
					{@attach form({ validations, validateEvent: 'change', label })}
					aria-invalid={hasError ? true : undefined}
					class={['checkbox checkbox-md shrink-0 bg-base-100 text-base-content/60', choiceBorder]}
				/>
				<span class="text-base-content/70">{item[labelKey]}</span>
			</label>
		{/each}
	</section>
</FormField>
