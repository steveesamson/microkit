<!-- A ukit() form for tests: exposes the kit through `onready`. -->
<script lang="ts">
	import ukit, { type Microkit } from '$lib/index.js';
	import type { FormSubmit, Params } from '@steveesamson/microform';
	import Check from '$lib/icons/checkmark-circled.svelte';

	type Props = {
		data: Params;
		onsubmit: FormSubmit;
		onready?: (kit: Microkit<Params>) => void;
	};
	const { data, onsubmit, onready }: Props = $props();

	// svelte-ignore state_referenced_locally
	// No start-up wait: microform only judges validity once its fields have settled (200ms by default).
	const kit = ukit({ data, options: { validateEvent: 'input', fieldWaitTimeInMilliSecond: 0 } });
	const { Form, Input, Select, FormButtons } = kit;
	// svelte-ignore state_referenced_locally
	onready?.(kit);

	const countries = [
		{ name: 'Nigeria', code: 'NG' },
		{ name: 'Ghana', code: 'GH' }
	];
</script>

<Form {onsubmit}>
	<Input name="name" label="Name" validations={['required']} />
	<Input name="email" type="email" label="Email" validations={['required', 'email']} />
	<Select name="country" label="Country" items={countries} labelKey="name" valueKey="code" />
	<FormButtons label="Save" Icon={Check} />
</Form>
