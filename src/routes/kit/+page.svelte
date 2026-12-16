<!-- The ukit() demo: the same kind of form as the home page's, with no form/values/errors props. -->
<script lang="ts">
	import ukit from '$lib/index.js';
	import CheckmarkCircled from '$lib/icons/checkmark-circled.svelte';
	import Envelope from '$lib/icons/envelope.svelte';
	import SecondForm from './second-form.svelte';
	import type { FormSubmitData, Params } from '$lib/types.js';

	const {
		Form,
		Input,
		Select,
		Textarea,
		RichText,
		RichEditor,
		ReadOnly,
		FormButtons,
		values,
		reset
	} = ukit({
		data: {
			fullname: 'Steve Samson',
			newsletter: '',
			email: '',
			password: '',
			country: '',
			beverage: 'coffee',
			favfoods: 'jrice,pando',
			comment: '',
			bio: '',
			article: '',
			attachments: ''
		},
		options: { validateEvent: 'input' }
	});

	const beverages = [
		{ label: 'Coffee', value: 'coffee' },
		{ label: 'Tea', value: 'tea' },
		{ label: 'Milk', value: 'milk' }
	];
	const foods = [
		{ label: 'Jollof rice', value: 'jrice' },
		{ label: 'Pando', value: 'pando' },
		{ label: 'Fried beans', value: 'fbeans' }
	];
	const countries = [
		{ name: 'Nigeria', code: 'NG' },
		{ name: 'Ghana', code: 'GH' }
	];
	const optIn = [{ label: 'Send me the newsletter', value: 'yes' }];

	let submitted = $state<Params>();
	let showOutside = $state(false);

	const save = ({ data }: FormSubmitData) => {
		submitted = data;
	};
	const onReset = () => {
		reset();
		submitted = undefined;
	};
</script>

<svelte:head><title>microkit demo</title></svelte:head>

<h1>ukit demo</h1>

<Form
	id="kit-form"
	onsubmit={save}
	class="not-prose mx-auto flex max-w-xl flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-12"
>
	<Input name="fullname" label="Full name" validations={['required']} />
	<Input type="checkbox" name="newsletter" labeless items={optIn} />
	{#if values.newsletter}
		<Input
			name="email"
			placeholder="you@example.com"
			iconBefore={{ Icon: Envelope, label: 'email', presentation: true }}
			validations={['required', 'email']}
		/>
	{/if}
	<Input type="password" name="password" validations={['required', 'minlen:8']} />
	<Select
		name="country"
		placeholder="Pick a country"
		items={countries}
		labelKey="name"
		valueKey="code"
		validations={['required']}
	/>
	<Input type="radio" name="beverage" items={beverages} inline validations={['required']} />
	<Input type="checkbox" name="favfoods" items={foods} inline validations={['required']} />
	<Textarea name="comment" rows={3} validations={['maxlen:20']} />
	<RichText name="bio" label="Short bio" placeholder="A line or two about you" />
	<RichEditor
		name="article"
		placeholder="Write something, then try the toolbar"
		tools={[{ type: 'image', multiple: true }, { type: 'code' }]}
	/>
	<Input type="file" name="attachments" multiple accept=".pdf,.txt" />
	<ReadOnly name="member_id" label="Member ID" value="MF-00042" />
	<!-- ok defaults to the form being valid; oncancel would default to reset. -->
	<FormButtons Icon={CheckmarkCircled} label="Submit" oncancel={onReset} />
</Form>

{#if submitted}
	<pre id="kit-out" class="not-prose mx-auto my-4 max-w-xl text-xs">{JSON.stringify(
			submitted,
			null,
			2
		)}</pre>
{/if}

<h2>A second form</h2>
<SecondForm />

<h2>A field outside its Form</h2>
<button class="btn btn-sm" type="button" onclick={() => (showOutside = true)}>Render it</button>
{#if showOutside}
	<svelte:boundary>
		<Input name="fullname" />
		{#snippet failed(error)}
			<p id="outside-error" class="text-error">{(error as Error).message}</p>
		{/snippet}
	</svelte:boundary>
{/if}
