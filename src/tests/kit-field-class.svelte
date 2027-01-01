<!-- Fields whose class lists the tests look at: one is named like a daisyUI component. -->
<script lang="ts">
	import ukit from '$lib/index.js';

	const { Form, Input, Select } = ukit({
		data: { status: 'open', password: '' },
		options: { validateEvent: 'input', fieldWaitTimeInMilliSecond: 0 }
	});
	const items = [{ label: 'Open', value: 'open' }];
</script>

<Form onsubmit={() => {}}>
	<Select name="status" label="Progress" {items} validations={['required']} />
	<Input name="password" type="password" label="Password" class="my-password" />
</Form>
