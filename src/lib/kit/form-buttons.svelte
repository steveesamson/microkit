<!-- FormButtons for a kit form: `ok` defaults to the form being valid, `oncancel` to reset. -->
<script lang="ts">
	import type { KitFormButtonsProps } from './types.js';
	import FormButtons from '$lib/form/form-buttons.svelte';
	import { getKit } from './context.js';

	let { ok, oncancel, busy = false, ...rest }: KitFormButtonsProps = $props();
	const { sanity, reset } = getKit('FormButtons');
</script>

<FormButtons {...rest} {busy} ok={ok ?? sanity.ok} oncancel={oncancel ?? (() => reset())} />
