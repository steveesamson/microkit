<script lang="ts">
	import type { IconComponent } from '$lib/types.js';
	import type { Component } from 'svelte';
	import Cancel from '$lib/icons/cancel.svelte';
	import Announcer from '$lib/common/announcer.svelte';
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
	let button: HTMLButtonElement;
	// Saved, a form is often reset, and then not valid. A button that is disabled while the keyboard
	// is on it loses it, so that waits until the keyboard has gone elsewhere.
	let held = $state(false);
	$effect(() => {
		if (busy) held = document.activeElement === button;
	});
	/** It does nothing, but keeps the keyboard. */
	const idle = $derived(busy || (held && !ok));
	const click = (e: Event) => {
		if (!idle) onsubmit?.(e);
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
		bind:this={button}
		type={onsubmit || idle ? 'button' : 'submit'}
		disabled={!ok && !idle}
		aria-disabled={idle || undefined}
		onclick={click}
		onblur={() => (held = false)}
	>
		{#if busy}
			<Spinner class="h-4 w-4" />
		{:else}
			<Icon class="h-4 w-4" />
		{/if}
		<span class="label text-inherit">{busy ? busyText : label}</span>
	</button>
	<!-- A short wait: what is over at once need not be told. -->
	<Announcer text={busy ? busyText : ''} wait={150} />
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
