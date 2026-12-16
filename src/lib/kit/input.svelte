<script lang="ts" generics="I extends ChoiceItem = ChoiceItem">
	import type { ChoiceItem, InputProps } from '$lib/types.js';
	import type { KitFieldProps } from './types.js';
	import Input from '$lib/form/input.svelte';
	import { getKit } from './context.js';

	let props: KitFieldProps<InputProps<I>> = $props();
	const { form, values, errors, files } = getKit('Input');
	// Only a file field takes `files`; the others would put it on their <input> as an attribute.
	const all = $derived((props.type === 'file' ? { ...props, files } : props) as InputProps<I>);

	let field: Input<I> | undefined = $state();
	/** Clears a text or file field. Get it with `bind:this`. */
	export const reset = () => field?.reset();
</script>

<Input {...all} {form} {values} {errors} bind:this={field} />
