<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type { KitFieldProps } from './types.js';
	import RichEditor from '$lib/form/rich-editor/index.svelte';
	import { getKit } from './context.js';

	let props: KitFieldProps<ComponentProps<typeof RichEditor>> = $props();
	const { form, values, errors } = getKit('RichEditor');
</script>

<RichEditor {...props} {form} {values} {errors} />
