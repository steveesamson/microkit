<script lang="ts">
	import type { IconComponent } from '$lib/types.js';
	import type { Component } from 'svelte';
	import Cancel from '$lib/icons/cancel.svelte';
	import Spinner from '$lib/icons/spinner.svelte';

	type Props = {
		oncancel: () => void;
		onsubmit?: (e: Event) => void;
		busy: boolean;
		ok: boolean;
		Icon: Component<IconComponent>;
		label: string;
		busyText?: string;
	};
	let { oncancel, onsubmit, Icon, busy, ok, label, busyText = 'Busy...' }: Props = $props();
	const click = (e: Event) => {
		if (!busy) onsubmit?.(e);
	};
</script>

<section class="flex flex-col gap-2 my-4 sm:flex-row sm:items-center sm:justify-center w-full">
	<button class="btn btn-soft px-8" type="button" onclick={oncancel}>
		<Cancel class="h-3 w-3" />
		<span class="label text-inherit">Cancel</span>
	</button>
	<!-- One button throughout, so the keyboard keeps its place. Busy, it does nothing, but is not
		 disabled: that too would take the keyboard from it. -->
	<button
		class={['btn btn-primary px-8', busy && 'busy']}
		type={onsubmit || busy ? 'button' : 'submit'}
		disabled={!ok && !busy}
		aria-disabled={busy || undefined}
		onclick={click}
	>
		{#if busy}
			<Spinner class="h-4 w-4" />
		{:else}
			<Icon class="h-4 w-4" />
		{/if}
		<span class="label text-inherit">{busy ? busyText : label}</span>
	</button>
	<!-- Always in the page, so screen readers announce it when it fills. -->
	<span class="sr-only" role="status">{busy ? busyText : ''}</span>
</section>

<style>
	/* daisyUI greys out what has aria-disabled, and its words with it: busy is to be read. */
	.busy {
		background-color: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-primary-content);
		cursor: progress;
	}
</style>
