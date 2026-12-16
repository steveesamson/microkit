<script lang="ts">
	import type { IconType } from '$lib/types.js';

	type Props = {
		icon: IconType;
		action?: () => void;
	};

	let { icon, action }: Props = $props();
</script>

{#if action}
	<button
		type="button"
		aria-label={icon.label ?? ''}
		class={['btn btn-ghost label', icon.class ?? '']}
		disabled={icon.disable}
		onclick={action}
	>
		<icon.Icon class="h-[1em]" />
	</button>
{:else}
	<span class="label">
		<icon.Icon class={['h-[1em]', icon.class ?? '']} />
	</span>
{/if}
