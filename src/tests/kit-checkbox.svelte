<!-- A checkbox group whose values are inside one another, for tests. -->
<script lang="ts">
	import ukit, { type ChoiceItem, type Microkit } from '$lib/index.js';
	import type { FormSubmit, Params } from '@steveesamson/microform';
	import Check from '$lib/icons/checkmark-circled.svelte';

	type Props = {
		data: Params;
		value?: string | string[];
		items: ChoiceItem[];
		onsubmit: FormSubmit;
		onready?: (kit: Microkit<Params>) => void;
	};
	const { data, value, items, onsubmit, onready }: Props = $props();

	// svelte-ignore state_referenced_locally
	const kit = ukit({ data, options: { validateEvent: 'input', fieldWaitTimeInMilliSecond: 0 } });
	const { Form, Input, FormButtons } = kit;
	// svelte-ignore state_referenced_locally
	onready?.(kit);
</script>

<Form {onsubmit}>
	<Input name="days" type="checkbox" label="Days" {value} {items} validations={['required']} />
	<FormButtons label="Save" Icon={Check} />
</Form>
