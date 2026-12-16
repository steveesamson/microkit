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
	let disabled = $derived(!ok || busy);
</script>

<section class="flex flex-col gap-2 my-4 sm:flex-row sm:items-center sm:justify-center w-full">
	<button class="btn btn-secondary px-8" type="button" onclick={oncancel}>
		<Cancel class="h-3 w-3" />
		<span class="label">Cancel</span>
	</button>
	{#if onsubmit}
		{#if busy}
			<label class="btn btn-primary px-8">
				<Spinner class="h-4 w-4" />
				<span class="label">{busyText}</span>
			</label>
		{:else}
			<button class="btn btn-primary px-8" {disabled} type="button" onclick={onsubmit}>
				<Icon class="h-4 w-4" />
				<span class="label">{label}</span>
			</button>
		{/if}
	{:else if busy}
		<label class="btn btn-primary px-8">
			<Spinner class="h-4 w-4" />
			<span class="label">{busyText}</span>
		</label>
	{:else}
		<button class="btn btn-primary px-8" {disabled} type="submit">
			<Icon class="h-4 w-4" />
			<span class="label">{label}</span>
		</button>
	{/if}
</section>
