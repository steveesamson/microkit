<!--
	The <form> of the nearest microkit() call. It wires submit; the fields inside it get their
	form, values and errors from microkit(), so they need none of those props.
-->
<script lang="ts">
	import type { KitFormProps } from './types.js';
	import { enterForm } from './context.js';

	let { onsubmit, children, ...rest }: KitFormProps = $props();

	const { submit } = enterForm();
</script>

<form {...rest} {@attach submit(onsubmit)}>
	{@render children()}
</form>
