<!-- One field of every kind, each required and with a hint, for the accessibility tests. -->
<script lang="ts">
	import ukit from '$lib/index.js';
	import Check from '$lib/icons/checkmark-circled.svelte';

	type Props = { busy?: boolean; ok?: boolean; onsubmit?: () => void; own?: object };
	const { busy = false, ok, onsubmit = () => {}, own = {} }: Props = $props();

	const { Form, Input, Select, Textarea, RichText, RichEditor, ReadOnly, FormButtons } = ukit({
		data: {
			email: '',
			secret: '',
			country: '',
			about: '',
			story: '',
			article: '',
			plan: '',
			days: '',
			paper: ''
		},
		options: { validateEvent: 'input', fieldWaitTimeInMilliSecond: 0 }
	});
	const items = [
		{ label: 'One', value: '1' },
		{ label: 'Two', value: '2' }
	];
	const validations = ['required' as const];
</script>

<p id="mine">Mine</p>
<Form {onsubmit}>
	<Input
		name="email"
		label="Email"
		subText="Hint of email"
		validations={['required', 'email']}
		autocomplete="email"
		aria-describedby="mine"
		{...own}
	/>
	<Input
		name="secret"
		type="password"
		label="Secret"
		subText="Hint of secret"
		{validations}
		autocomplete="new-password"
	/>
	<Select
		name="country"
		label="Country"
		subText="Hint of country"
		{items}
		{validations}
		autocomplete="country"
	/>
	<Textarea
		name="about"
		label="About"
		subText="Hint of about"
		{validations}
		autocomplete="street-address"
		{...own}
	/>
	<RichText name="story" label="Story" subText="Hint of story" {validations} />
	<RichEditor name="article" label="Article" subText="Hint of article" {validations} />
	<Input name="plan" type="radio" label="Plan" subText="Hint of plan" {items} {validations} />
	<Input name="days" type="checkbox" label="Days" subText="Hint of days" {items} {validations} />
	<Input
		name="paper"
		type="file"
		label="Paper"
		subText="Hint of paper"
		accept=".pdf"
		{validations}
	/>
	<ReadOnly name="code" label="Code" subText="Hint of code" value="A1" />
	<FormButtons label="Save" busyText="Saving" Icon={Check} {busy} {ok} />
</Form>
