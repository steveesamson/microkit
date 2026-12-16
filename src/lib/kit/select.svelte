<script lang="ts" generics="I extends ChoiceItem = ChoiceItem">
	import type { ChoiceItem, SelectProps } from '$lib/types.js';
	import type { KitFieldProps } from './types.js';
	import Select from '$lib/form/select.svelte';
	import { getKit } from './context.js';

	let props: KitFieldProps<SelectProps<I>> = $props();
	const { form, values, errors } = getKit('Select');
</script>

<Select {...props as SelectProps<I>} {form} {values} {errors} />
