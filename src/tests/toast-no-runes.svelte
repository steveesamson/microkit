<!-- No runes here, so Svelte compiles it in legacy mode, where setting `toast.value` invalidates `toast`. -->
<script lang="ts">
	import { useEvents } from 'svesta';
	import { Toast } from '$lib/index.js';

	const toast = useEvents<string>('toast-no-runes');
</script>

<button type="button" onclick={() => (toast.value = 'Saved')}>Save</button>
<Toast {toast} />
