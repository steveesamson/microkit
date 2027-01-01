<!--
	A dashed zone that stands in for a hidden file input: clicking it (or Enter or Space) opens the
	input's picker, and dropping files on it puts them into the input as a pick would. The field that
	owns the input keeps its own wiring: it sees the usual input and change events.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import type { IconComponent } from '$lib/types.js';
	import Download from '$lib/icons/download.svelte';
	import { accepts, acceptsType, acceptedList, acceptedNoun, dropCaption } from './accepts.js';
	import { fieldBorder } from './field-style.js';

	type Props = {
		/** The file input this zone stands in for. */
		input: HTMLInputElement | undefined;
		/** Id of the field's label: the zone is named by it, then by all of its own text. */
		labelledby?: string;
		/** Ids of what describes the field: its hint and its error. */
		describedby?: string;
		accept?: string | null;
		multiple?: boolean | null;
		disabled?: boolean | null;
		/** Shows the error border. */
		invalid?: boolean;
		/** The zone's text. Defaults to naming the kind and how many, from `accept`. */
		caption?: string;
		Icon?: Component<IconComponent>;
		class?: ClassValue;
	};

	let {
		input,
		labelledby,
		describedby,
		accept,
		multiple = false,
		disabled = false,
		invalid = false,
		caption,
		Icon = Download,
		class: className
	}: Props = $props();

	let dragging = $state(false);
	// True while what's dragged has nothing the zone would take.
	let rejected = $state(false);
	const text = $derived(caption ?? dropCaption(acceptedNoun(accept), !!multiple));
	const accepted = $derived(acceptedList(accept));
	const textId = $props.id();

	const choose = () => {
		if (!disabled) input?.click();
	};
	const onkeydown = (e: KeyboardEvent) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			choose();
		}
	};
	/**
	 * Whether nothing dragged would be taken. Only the files' types are known while dragging, so a
	 * file with no known type (e.g. ".conf") counts as maybe, and isn't rejected.
	 */
	const nothingAccepted = (data: DataTransfer | null) => {
		const items = Array.from(data?.items ?? []).filter((item) => item.kind === 'file');
		if (!items.length) return true;
		return items.every((item) => acceptsType(item.type, accept) === false);
	};
	const ondragover = (e: DragEvent) => {
		e.preventDefault();
		if (disabled) return;
		rejected = nothingAccepted(e.dataTransfer);
		// Still 'copy' when rejected: the drop checks file names, which are surer than types.
		if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
		dragging = true;
	};
	const ondragleave = (e: DragEvent) => {
		// Moving over a child also fires dragleave: only leaving the zone itself counts.
		const zone = e.currentTarget as HTMLElement;
		if (!zone.contains(e.relatedTarget as Node | null)) dragging = rejected = false;
	};
	const ondrop = (e: DragEvent) => {
		e.preventDefault();
		dragging = rejected = false;
		if (!input || disabled) return;
		// Drops skip the picker's filter, so check them against `accept` here.
		const dropped = Array.from(e.dataTransfer?.files ?? []).filter((file) => accepts(file, accept));
		if (!dropped.length) return;
		const transfer = new DataTransfer();
		for (const file of multiple ? dropped : dropped.slice(0, 1)) transfer.items.add(file);
		input.files = transfer.files;
		// The events a pick fires, so the field and microform handle a drop like a pick.
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new Event('change', { bubbles: true }));
	};
</script>

<div
	role="button"
	aria-labelledby={labelledby
		? [labelledby, textId, accepted && `${textId}-types`].filter(Boolean).join(' ')
		: undefined}
	aria-describedby={describedby}
	tabindex={disabled ? -1 : 0}
	aria-disabled={!!disabled}
	class={[
		'flex w-full cursor-pointer flex-col items-center justify-center rounded-md border-dashed bg-base-100 px-4 py-3 text-sm text-base-content/70 transition-colors hover:border-primary',
		dragging
			? rejected
				? 'border border-error bg-error/10'
				: 'border border-primary bg-primary/10'
			: invalid
				? 'border border-error'
				: fieldBorder,
		disabled && 'cursor-not-allowed opacity-50',
		className
	]}
	onclick={choose}
	{onkeydown}
	{ondragover}
	ondragenter={ondragover}
	{ondragleave}
	{ondrop}
>
	<span class="flex max-w-full items-center gap-2">
		<Icon class="h-5 w-5 shrink-0" />
		<span class="min-w-0 wrap-anywhere" id={textId}>{text}</span>
	</span>
	{#if accepted}
		<span
			class="max-w-full text-center text-xs wrap-anywhere text-base-content/70"
			id={`${textId}-types`}>{accepted}</span
		>
	{/if}
</div>
