<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import Star from '$lib/icons/star.svelte';
	import type { Validator, FormErrors } from '$lib/types.js';
	import makeName from '$lib/utils/make-name.js';

	type Props = {
		/**
		 * The control's id: the label points at it with `for`, and has the id `${id}-label` for
		 * controls that aren't inputs to point back with aria-labelledby.
		 */
		id?: string;
		/** A group of controls (radios, checkboxes): named by a <legend> instead of a <label>. */
		group?: boolean;
		errors?: FormErrors;
		labeless?: boolean;
		// disabled?: boolean;
		name?: string;
		/** Hint under the label: text, or a snippet for markup. */
		subText?: string | Snippet;
		label?: string;
		validations?: Validator[];
		children: Snippet;
		class?: ClassValue;
	};

	let {
		id,
		group = false,
		errors,
		labeless = false,
		// disabled = false,
		name = '',
		label = '',
		subText,
		validations = [],
		children,
		class: className = ''
	}: Props = $props();

	const required = $derived(!!validations && validations.indexOf('required') >= 0);
	const labelId = $derived(id ? `${id}-label` : undefined);
</script>

{#snippet text()}
	{label || makeName(name)}
	{#if required}
		<Star class="text-error w-2 h-2" aria-hidden="true" />
	{/if}
{/snippet}

<!-- The name is prefixed: bare, a field named "status" or "table" would get daisyUI's styles. -->
<fieldset
	class={[
		'fieldset text-left form-field w-full max-w-full mt-4',
		name && `name_${name}`,
		className
	]}
>
	<!-- A labeless field keeps its label for screen readers, out of sight. -->
	{#if group}
		<legend
			class={['fieldset-legend text-sm font-medium my-0 py-0', labeless && 'sr-only']}
			id={labelId}
		>
			{@render text()}
		</legend>
	{:else}
		<label
			for={id}
			class={['fieldset-legend text-sm font-medium my-0 py-0', labeless && 'sr-only']}
			id={labelId}
		>
			{@render text()}
		</label>
	{/if}
	<!-- Shown even without a label: labeless hides only the label. -->
	{#if subText}
		<p class="label">
			{#if typeof subText === 'string'}{subText}{:else}{@render subText()}{/if}
		</p>
	{/if}
	{@render children()}
</fieldset>
{#if errors && errors[name]}
	<p class="text-error text-sm text-left">
		{errors[name]}
	</p>
{/if}
