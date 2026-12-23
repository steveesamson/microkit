<!--
	One field component for every kind of <input>. `type` picks the field and the props it takes:
	- left out, or a text-like type: a text field, with optional icons; other attributes go onto the <input>
	- 'password': a password field with a show/hide toggle
	- 'file': a file picker
	- 'hidden': a hidden value
	- 'radio': one choice from `items`
	- 'checkbox': several choices from `items`, as their values joined by commas
-->
<script lang="ts" generics="T extends ChoiceItem = ChoiceItem">
	import { onMount } from 'svelte';
	import type { ChoiceItem, InputProps } from '$lib/types.js';
	import Text from './_text.svelte';
	import Password from './_password.svelte';
	import FileInput from './_file.svelte';
	import Radio from './_radio.svelte';
	import Checkbox from './_checkbox.svelte';

	let { errors = $bindable(), values = $bindable(), ...props }: InputProps<T> = $props();

	let text: Text | undefined = $state();
	let file: FileInput | undefined = $state();
	/** Clears a text or file field. Get it with `bind:this`. */
	export const reset = () => (text ?? file)?.reset();

	onMount(() => {
		if (props.type === 'hidden' && props.value !== undefined) {
			values[props.name] = props.value;
		}
	});
</script>

{#if props.type === 'hidden'}
	<input
		type="hidden"
		id={props.name}
		name={props.name}
		value={values[props.name]}
		{@attach props.form()}
	/>
{:else if props.type === 'password'}
	<Password {...props} bind:values bind:errors />
{:else if props.type === 'file'}
	<FileInput {...props} bind:values bind:errors bind:this={file} />
{:else if props.type === 'radio'}
	<Radio {...props} bind:values bind:errors />
{:else if props.type === 'checkbox'}
	<Checkbox {...props} bind:values bind:errors />
{:else}
	<Text {...props} bind:values bind:errors bind:this={text} />
{/if}
