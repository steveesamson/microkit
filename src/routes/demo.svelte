<script lang="ts">
	import ukit from '$lib/index.js';
	import type { Params } from '@steveesamson/microform';
	import type { FormSubmitData } from '$lib/types.js';
	import Envelope from '$lib/icons/envelope.svelte';
	import CheckmarkCircled from '$lib/icons/checkmark-circled.svelte';

	const { Form, Input, Select, Textarea, RichText, RichEditor, ReadOnly, FormButtons, reset } =
		ukit({
			data: {
				fullname: 'Steve Samson',
				email: '',
				password: '',
				country: '',
				beverage: 'coffee',
				favfoods: 'jrice,pando',
				comment: '',
				bio: '',
				resume: '',
				article: ''
			},
			options: { validateEvent: 'input' }
		});

	const beverages: Params[] = [
		{ label: 'Coffee', value: 'coffee' },
		{ label: 'Tea', value: 'tea' },
		{ label: 'Milk', value: 'milk' }
	];
	const foods: Params[] = [
		{ label: 'Jollof rice', value: 'jrice' },
		{ label: 'Pando', value: 'pando' },
		{ label: 'Fried beans', value: 'fbeans' },
		{ label: 'Fried plantain', value: 'fplantain' }
	];
	const countries: Params[] = [
		{ name: 'Nigeria', code: 'NG' },
		{ name: 'Ghana', code: 'GH' },
		{ name: 'Kenya', code: 'KE' }
	];

	let submitted = $state<Params>();
	const save = ({ data, files }: FormSubmitData) => {
		// File objects don't print as JSON: show each pending file's name instead.
		submitted = { data, files: Object.values(files?.pendings ?? {}).map((m) => m.fileName) };
	};
	const onReset = () => {
		reset();
		submitted = undefined;
	};
</script>

<Form
	class="not-prose mx-auto flex max-w-xl flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-12"
	onsubmit={save}
>
	<Input name="fullname" label="Full name" validations={['required']} />
	<Input
		name="email"
		label="Email"
		placeholder="you@example.com"
		subText="We never share your email."
		iconBefore={{ Icon: Envelope, label: 'email', presentation: true }}
		validations={['required', 'email']}
	/>
	<Input name="password" type="password" label="Password" validations={['required', 'minlen:8']} />
	<Select
		name="country"
		label="Country"
		placeholder="Pick a country"
		items={countries}
		labelKey="name"
		valueKey="code"
		validations={['required']}
	/>
	<Input
		type="radio"
		name="beverage"
		label="Beverage"
		items={beverages}
		inline
		validations={['required']}
	/>
	<Input
		type="checkbox"
		name="favfoods"
		label="Favourite foods"
		items={foods}
		inline
		validations={['required']}
	/>
	<Textarea name="comment" label="Comment" rows={3} validations={['maxlen:200']} />
	<RichText name="bio" label="Short bio" placeholder="A line or two about you" />
	<Input
		name="resume"
		label="Resume"
		type="file"
		accept=".pdf,.doc,.docx"
		validations={['file-size-mb:3']}
	/>
	<RichEditor
		name="article"
		label="Article"
		placeholder="Write something, then try the toolbar"
		tools={[
			{ type: 'image', multiple: true },
			{ type: 'video' },
			{ type: 'document' },
			{ type: 'code' }
		]}
	/>
	<ReadOnly name="member_id" label="Member ID" value="MF-00042" />
	<FormButtons Icon={CheckmarkCircled} label="Submit" oncancel={onReset} />
</Form>

{#if submitted}
	<section class="not-prose mockup-code mx-auto my-4 max-w-xl text-xs">
		<pre class="px-4"><code>{JSON.stringify(submitted, null, 2)}</code></pre>
	</section>
{/if}
