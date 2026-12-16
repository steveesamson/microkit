<!-- A second ukit() form: one ukit() per component, so it lives in its own component. -->
<script lang="ts">
	import ukit from '$lib/index.js';
	import type { Params } from '$lib/types.js';

	const { Form, Input, sanity } = ukit({ data: { nickname: '' } });
	let submitted = $state<Params>();
</script>

<Form
	id="second-form"
	onsubmit={({ data }) => {
		submitted = data;
	}}
	class="not-prose mx-auto flex max-w-xl flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-12"
>
	<Input name="nickname" validations={['required']} />
	<button class="btn btn-secondary" type="submit" disabled={!sanity.ok}>Save</button>
</Form>
{#if submitted}
	<pre id="second-out" class="not-prose mx-auto my-4 max-w-xl text-xs">{JSON.stringify(
			submitted
		)}</pre>
{/if}
