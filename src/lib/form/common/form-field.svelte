<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import Star from '$lib/icons/star.svelte';
	import { describedBy, fieldAria, isRequired } from './field-aria.js';
	import type { Validator, FormErrors } from '$lib/types.js';
	import Announcer from '$lib/common/announcer.svelte';
	import makeName from '$lib/utils/make-name.js';

	type Props = {
		/**
		 * The control's id: the label points at it with `for`, and has the id `${id}-label` for
		 * controls that aren't inputs to point back with aria-labelledby.
		 */
		id?: string;
		/** A group of controls (radios, checkboxes): named by a <legend> instead of a <label>. */
		group?: boolean | 'radiogroup';
		/**
		 * Says "Required" in the element `${id}-required`, out of sight, for a control that cannot have
		 * aria-required: a button, or a group of checkboxes.
		 */
		saysRequired?: boolean;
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
		saysRequired = false,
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

	const required = $derived(isRequired(validations));
	const error = $derived(errors?.[name]);
	// A group is described here. Any other field's control points at the same ids itself.
	const aria = $derived.by(() => {
		if (!group || !id) return {};
		const field = { subText, error, validations };
		return group === 'radiogroup'
			? { role: group, ...fieldAria(id, field) }
			: { 'aria-describedby': describedBy(id, field, saysRequired) };
	});
	let announcer: Announcer | undefined = $state();
	const labelId = $derived(id ? `${id}-label` : undefined);
</script>

{#snippet text()}
	{label || makeName(name)}
	{#if required}
		<Star class="text-error w-2 h-2" aria-hidden="true" />
	{/if}
{/snippet}

<!-- The name is prefixed: bare, a field named "status" or "table" would get daisyUI's styles. -->
<!-- min-w-0: a fieldset is otherwise never narrower than its content, and runs off a phone. -->
<fieldset
	{...aria}
	oninput={() => announcer?.hold()}
	onfocusout={() => announcer?.now()}
	class={[
		'fieldset text-left form-field w-full max-w-full min-w-0 mt-4',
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
		<!-- daisyUI keeps .label on one line. -->
		<p class="label whitespace-normal text-base-content/70" id={id && `${id}-hint`}>
			{#if typeof subText === 'string'}{subText}{:else}{@render subText()}{/if}
		</p>
	{/if}
	{#if saysRequired && required}
		<span id={id && `${id}-required`} hidden>Required</span>
	{/if}
	{@render children()}
	<Announcer text={error} bind:this={announcer} />
</fieldset>
{#if error}
	<p class="error text-error text-sm text-left" id={id && `${id}-error`}>
		{error}
	</p>
{/if}

<style>
	/* The error colour as it is can be too light for small words: daisyUI's own is. */
	.error {
		color: color-mix(in oklab, var(--color-error) 60%, var(--color-base-content));
	}
</style>
