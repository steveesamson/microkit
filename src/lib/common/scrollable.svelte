<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import bindInfiniteScroll from '$lib/utils/actions/infinite-scroll.js';
	type Props = {
		scroller?: HTMLElement;
		threshold?: number;
		children: Snippet;
		class?: ClassValue;
		onmore?: () => void;
	};

	let {
		children,
		scroller = $bindable(),
		threshold = 0,
		onmore,
		class: className = ''
	}: Props = $props();

	onMount(() => {
		if (!scroller) return;
		const exitScroll = bindInfiniteScroll(
			scroller,
			() => {
				if (onmore) {
					onmore();
				}
			},
			threshold
		);
		document.addEventListener(
			'scroll',
			() => {
				console.log('body scroll...');
			},
			{ passive: true }
		);
		return exitScroll;
	});
</script>

<section
	class={[
		'scrollable flex-auto p-4 md:p-8 w-full overflow-x-hidden overflow-y-auto overscroll-contain text-center',
		className
	]}
	bind:this={scroller}
>
	{@render children()}
</section>

<style>
	.scrollable {
		height: var(--scrollable-height, auto);
	}
</style>
