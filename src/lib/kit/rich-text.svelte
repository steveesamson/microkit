<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type { KitFieldProps } from './types.js';
	import RichText from '$lib/form/rich-text.svelte';
	import { getKit } from './context.js';

	let props: KitFieldProps<ComponentProps<typeof RichText>> = $props();
	const { form, values, errors } = getKit('RichText');
</script>

<RichText {...props} {form} {values} {errors} />
