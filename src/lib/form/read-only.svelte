<script lang="ts">
	import { fieldBorder } from '$lib/form/common/field-style.js';
	import { describedBy } from '$lib/form/common/field-aria.js';
	import type { ClassValue } from 'svelte/elements';
	import FormField from './common/form-field.svelte';

	type Props = {
		name: string;
		label?: string;
		subText?: string;
		value?: string | number;
		labeless?: boolean;
		class?: ClassValue;
	};

	let { name, label, value, labeless = false, subText, class: className = '' }: Props = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let display = $derived<string | number>(value ?? '');
</script>

<FormField {id} {...{ name, label, labeless, subText }}>
	<div
		{id}
		role="textbox"
		aria-readonly="true"
		aria-labelledby={`${id}-label`}
		aria-describedby={describedBy(id, { subText })}
		class={[
			'textarea border-dashed bg-base-100 gap-0 overflow-hidden w-full rounded-box text-left',
			fieldBorder,
			className
		]}
	>
		{display}
	</div>
</FormField>
