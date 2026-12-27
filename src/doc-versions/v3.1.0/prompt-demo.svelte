<script lang="ts">
	import { Prompt } from '$lib/index.js';

	const all = ['budget.xlsx', 'contract.pdf', 'notes.txt'];
	let files = $state([...all]);
	let doomed = $state<string>();

	const remove = () => {
		files = files.filter((file) => file !== doomed);
		doomed = undefined;
	};
</script>

<div class="not-prose card mx-auto my-4 max-w-md border border-base-300 bg-base-200 p-6">
	<ul class="flex flex-col gap-2">
		{#each files as file (file)}
			<li class="flex items-center justify-between gap-4">
				<span>{file}</span>
				<button type="button" class="btn btn-soft btn-sm" onclick={() => (doomed = file)}>
					Delete
				</button>
			</li>
		{:else}
			<li class="flex items-center justify-between gap-4">
				<span class="text-base-content/60">No files left.</span>
				<button type="button" class="btn btn-soft btn-sm" onclick={() => (files = [...all])}>
					Start again
				</button>
			</li>
		{/each}
	</ul>
</div>

<Prompt
	title="Delete this file?"
	yesLabel="Delete"
	noLabel="Keep it"
	show={!!doomed}
	onyes={remove}
	onno={() => (doomed = undefined)}
>
	<strong>{doomed}</strong> will be deleted for good.
</Prompt>
