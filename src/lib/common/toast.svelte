<script lang="ts">
	import { fade } from 'svelte/transition';
	import CheckmarkCircled from '$lib/icons/checkmark-circled.svelte';
	import ErrorIcon from '$lib/icons/error.svelte';
	import type { ToastEvent } from '$lib/types.js';

	type Props = {
		/** The event to show, e.g. svesta's `useEvents<string>('toast')`: its `value` as a success, its `error` as an error. */
		toast: ToastEvent;
	};
	const { toast }: Props = $props();

	/** How long a message stays, in ms. */
	const DURATION = 10000;

	const isError = $derived(!!toast.error);
	const message = $derived(toast.error || toast.value);

	// Reads the event itself, not `message`: the same text set again restarts the countdown.
	$effect(() => {
		if (!toast.error && !toast.value) return;
		const timer = setTimeout(() => toast.clear(), DURATION);
		return () => clearTimeout(timer);
	});

	// The event outlives this component: clear it on the way out, so an old message isn't shown again.
	// Depends on nothing: a parent without runes invalidates `toast` each time it sets a message on
	// it, which would clear that message at once.
	$effect(() => () => toast.clear());
</script>

<!-- Always in the page, so screen readers announce a message when it appears. -->
<div
	class="toast toast-center pointer-events-none z-50 max-w-[min(32rem,calc(100vw-2rem))] items-center whitespace-normal"
	aria-live={isError ? 'assertive' : 'polite'}
>
	{#if message}
		<button
			type="button"
			class={[
				'alert alert-soft pointer-events-auto cursor-pointer',
				isError ? 'alert-error' : 'alert-success'
			]}
			title="Dismiss"
			onclick={() => toast.clear()}
			transition:fade
		>
			{#if isError}
				<ErrorIcon class="h-6 w-6" />
			{:else}
				<CheckmarkCircled class="h-6 w-6" />
			{/if}
			<span class="text-base-content min-w-0 text-start text-sm wrap-anywhere">{message}</span>
		</button>
	{/if}
</div>
