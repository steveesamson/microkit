<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type { KitFieldProps } from './types.js';
	import Textarea from '$lib/form/textarea.svelte';
	import { getKit } from './context.js';

	let props: KitFieldProps<ComponentProps<typeof Textarea>> = $props();
	const { form, values, errors } = getKit('Textarea');
</script>

<Textarea {...props} {form} {values} {errors} />
