<script lang="ts">
	import { fieldBorder, fieldPlaceholder } from '$lib/form/common/field-style.js';
	import { fieldAria } from '$lib/form/common/field-aria.js';
	import { onMount } from 'svelte';
	import type { TextInputProps } from '$lib/types.js';
	import FormField from './common/form-field.svelte';
	import FieldIconOrButton from './common/field-icon-or-button.svelte';

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		placeholder = '',
		validations = [],
		iconBefore,
		oniconBefore,
		iconAfter,
		oniconAfter,
		label,
		value = '',
		labeless = false,
		type = 'text',
		subText,
		class: className,
		...rest
	}: TextInputProps = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let instance: HTMLInputElement | undefined = $state();
	export const reset = () => {
		if (instance) {
			instance.value = '';
		}
	};
	let hasError = $derived(errors[name]);
	const aria = $derived(
		fieldAria(id, {
			subText,
			error: hasError,
			validations,
			own: rest
		})
	);
	onMount(() => {
		if (value) {
			values[name] = value;
		}
	});
</script>

<FormField {id} {...{ name, label, validations, labeless, subText, errors }}>
	{#if iconBefore || iconAfter}
		<label
			class={[
				'input input-field gap-0 overflow-hidden w-full',
				hasError ? 'input-error' : fieldBorder
			]}
		>
			{#if iconBefore}
				<FieldIconOrButton icon={iconBefore} action={oniconBefore} />
			{/if}
			<input
				{id}
				aria-labelledby={`${id}-label`}
				{type}
				{name}
				{placeholder}
				value={values[name]}
				autocomplete="off"
				class={['input grow shadow-none', fieldPlaceholder, className]}
				{...rest}
				{...aria}
				bind:this={instance}
				{@attach form({ validateEvent: 'input', validations, label })}
			/>
			{#if iconAfter}
				<FieldIconOrButton icon={iconAfter} action={oniconAfter} />
			{/if}
		</label>
	{:else}
		<input
			{type}
			{id}
			aria-labelledby={`${id}-label`}
			{name}
			{placeholder}
			value={values[name]}
			autocomplete="off"
			{...rest}
			{...aria}
			bind:this={instance}
			{@attach form({ validateEvent: 'input', validations, label })}
			class={[
				'input w-full rounded-md',
				fieldPlaceholder,
				className,
				hasError ? 'input-error' : fieldBorder
			]}
		/>
	{/if}
</FormField>
