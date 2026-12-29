<script lang="ts">
	import { useEvents } from 'svesta';
	import { Toast } from '$lib/index.js';

	const toast = useEvents<string>('toast');
</script>

<div class="not-prose my-4 flex justify-center gap-4">
	<button type="button" class="btn btn-soft" onclick={() => (toast.value = 'Profile updated.')}>
		Show a success
	</button>
	<button
		type="button"
		class="btn btn-soft"
		onclick={() => (toast.error = 'There was an error while updating your profile.')}
	>
		Show an error
	</button>
</div>

<Toast {toast} />
