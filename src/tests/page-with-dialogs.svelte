<!-- Two pages of an app. The first has a Dialog and a Prompt, which nobody has opened. -->
<script lang="ts">
	import { Dialog, Prompt } from '$lib/index.js';

	let page = $state('Accounts');
	const nothing = () => {};
</script>

<button onclick={() => (page = 'Settings')}>Go to settings</button>

{#if page === 'Accounts'}
	<h1>Accounts</h1>
	<Dialog title="Invite someone" show={false} onclose={nothing}>They get a link by email.</Dialog>
	<Prompt title="Deactivate the account?" show={false} onyes={nothing} onno={nothing}>
		They cannot sign in again.
	</Prompt>
{:else}
	<h1>Settings</h1>
{/if}
