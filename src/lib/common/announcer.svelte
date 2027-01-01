<!--
	Tells a screen reader `text`, which is also on the page for who sees it. It waits until nothing
	has changed for a while, so it does not speak over someone who types, and tells the same text
	once. The words are taken out again soon after, so they are not found on the page twice.
-->
<script lang="ts">
	import { untrack } from 'svelte';

	type Props = {
		text?: string;
		/** How long it waits, in ms. */
		wait?: number;
	};
	const { text = '', wait = 1000 }: Props = $props();

	/** Long enough for every screen reader to have taken the words. */
	const STAYS = 2000;

	let spoken = $state('');
	let told = '';
	let timer: ReturnType<typeof setTimeout> | undefined;

	const tell = (after: number) => {
		if (!text || text === told) return;
		clearTimeout(timer);
		timer = setTimeout(() => {
			spoken = told = text;
			timer = setTimeout(() => (spoken = ''), STAYS);
		}, after);
	};
	/** Starts the wait again: call it on each key. */
	export const hold = () => tell(wait);
	/** Tells it now, if it has not been told. */
	export const now = () => tell(0);

	$effect(() => {
		if (text) {
			untrack(() => tell(wait));
		} else {
			clearTimeout(timer);
			spoken = told = '';
		}
	});
	$effect(() => () => clearTimeout(timer));
</script>

<!-- Always in the page, so screen readers notice when it fills. -->
<span class="sr-only" aria-live="polite">{spoken}</span>
