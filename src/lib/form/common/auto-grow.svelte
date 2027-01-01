<script lang="ts">
	import { fieldBorder } from '$lib/form/common/field-style.js';
	import type { fieldAria } from '$lib/form/common/field-aria.js';
	import { onMount } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		/** The field's id: its label has the id `${id}-label`. */
		id?: string;
		editor?: HTMLElement;
		name: string;
		placeholder?: string;
		html?: string;
		class?: ClassValue;
		hasError?: boolean;
		/** What fieldAria() gives for the field. */
		aria?: ReturnType<typeof fieldAria>;
	};
	let {
		id,
		editor = $bindable(),
		name,
		html = '',
		placeholder,
		hasError,
		aria,
		class: className = ''
	}: Props = $props();

	onMount(() => {
		if (html && editor) {
			// A contenteditable's content belongs to the browser once editing starts, so Svelte
			// never renders into this element; setting the starting HTML once here is safe.
			// eslint-disable-next-line svelte/no-dom-manipulating
			editor.innerHTML = html;
		}
	});
</script>

<div
	{id}
	role="textbox"
	aria-multiline="true"
	aria-labelledby={id ? `${id}-label` : undefined}
	{...aria}
	class={[
		'contenteditable textarea rounded-box w-full text-left',
		className,
		hasError ? 'textarea-error' : fieldBorder
	]}
	tabindex="0"
	contenteditable={true}
	data-placeholder={placeholder || `Enter ${name}`}
	bind:this={editor}
></div>

<style>
	[contenteditable='true']:empty:before {
		content: attr(data-placeholder);
		display: inline;
		font-weight: 400;
		color: color-mix(in oklab, var(--color-base-content) 70%, transparent);
	}
	[contenteditable='true'] :global(*) {
		text-align: left;
		line-height: 1.7;
	}
</style>
