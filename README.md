# @steveesamson/microkit

Svelte 5 forms with less wiring. `ukit()`, the package's default export, takes the same options as [`@steveesamson/microform`](https://github.com/steveesamson/microform) and returns ready-made field components already wired to the form: fields, a rich text editor and media forms. Each draws its own label, error and hint.

Docs and live examples: https://steveesamson.github.io/microkit

## Install

```bash
pnpm add @steveesamson/microform @steveesamson/microkit
```

Peer dependencies: `svelte` 5.29 or later, `@steveesamson/microform` 2.3.1 or later, `tailwindcss` 4 and `daisyui` 5.

## Styling

The components use Tailwind CSS and daisyUI classes, which your app provides. Point Tailwind at the kit so it generates them:

```css
@import 'tailwindcss';
@plugin 'daisyui';
@source '../node_modules/@steveesamson/microkit/dist';
```

Adjust the `@source` path to where your CSS file sits.

## Use

```svelte
<script lang="ts">
	import ukit from '@steveesamson/microkit';
	import type { FormSubmitData } from '@steveesamson/microform';
	import Envelope from '@steveesamson/microkit/icons/envelope.svelte';
	import CheckmarkCircled from '@steveesamson/microkit/icons/checkmark-circled.svelte';

	const { Form, Input, Select, FormButtons, values } = ukit({
		data: { email: '', country: '' }
	});
	const countries = [
		{ name: 'Nigeria', code: 'NG' },
		{ name: 'Ghana', code: 'GH' }
	];
	const save = ({ data, files }: FormSubmitData) => console.log(data, files);
</script>

<Form onsubmit={save}>
	<Input
		name="email"
		iconBefore={{ Icon: Envelope, label: 'email', presentation: true }}
		validations={['required', 'email']}
	/>
	<Select name="country" items={countries} labelKey="name" valueKey="code" />
	<FormButtons Icon={CheckmarkCircled} label="Save" />
</Form>
```

- Fields inside `<Form>` need no `form`, `values` or `errors`.
- `name` must be a key of `data`, so a typo is a type error. `labelKey` and `valueKey` must be keys of the items.
- `FormButtons` enables submit when the form is valid, and Cancel resets the form. Pass `ok` or `oncancel` to change that.
- `values` and `errors` come back read-only, for showing or hiding parts of the form: `{#if values.newsletter}`. `sanity`, `reset` and `files` (the media list) come back too, and `field`, microform's `form` attachment, for a custom input inside `<Form>`: `<input name="nickname" {@attach field({ validations: ['required'] })} />`.
- Call `ukit()` at the top level of a component's `<script>`, once per component. It shares the form with its fields through Svelte's context, so a second form goes in a component of its own.

### When the data isn't known upfront

**The fields come from a schema.** Leave out `data`: `name` then takes any string, and each field adds itself to `values` when it mounts.

```svelte
<script lang="ts">
	const { Form, Input } = ukit();
</script>

<Form onsubmit={save}>
	{#each schema.fields as field (field.name)}
		<Input name={field.name} type={field.type} />
	{/each}
</Form>
```

**The values arrive before the form is shown.** Load them first, then give them to a component that calls `ukit()`:

```svelte
<!-- EditUser.svelte -->
<script lang="ts">
	let { user } = $props();
	const { Form, Input } = ukit({ data: user });
</script>

<!-- +page.svelte -->
{#await loadUser(id) then user}
	<EditUser {user} />
{/await}
```

**The values arrive after the form is shown.** Pass them to `reset`. It makes them the form's starting data and writes them into the fields, and later resets, such as Cancel, come back to them:

```svelte
<script lang="ts">
	const { Form, Input, reset } = ukit({ data: { name: '', email: '' } });
	loadUser(id).then((user) => reset(user));
</script>
```

## Exports

- `ukit` (the default export, also named `microkit`). The form's fields and buttons come only from it: `Form`, `Input` (every `<input>`: text-like, password, file, hidden, and radio and checkbox groups by `type`), `Select`, `Textarea`, `RichText`, `RichEditor`, `ReadOnly` and `FormButtons`.
- Self-contained components, imported directly: `ImageForm`, `VideoForm` and `DocumentForm` (each runs its own form), `Dialog`, `Prompt`, `ImageGallery` and `Toast` (shows the message of an event, such as one from [svesta](https://steveesamson.github.io/svesta)), and `Scrollable` and `ScrollableWrapper`.
- `submitter(submitted).upload(…).save(…).remove(…)`, which runs a submit through those three stages of saving a form with `RichEditor`s, in order, as a promise.
- Types: `Microkit`, `MicrokitProps`, `KitFormProps`, `KitFormButtonsProps`, and shared ones such as `ChoiceItem`, `IconType`, `FormMedia` and `ToastEvent`. Core's types come from `@steveesamson/microform`.
- Icons are a subpath export, one file each, under `@steveesamson/microkit/icons/`. Import them with or without the `.svelte` extension (up to 3.0.1, only without).

## Developing

This repo expects `microform` checked out next to it: `@steveesamson/microform` is linked from `../microform` as a dev dependency. Build core's package there first (`pnpm prepack`), then:

```bash
pnpm install
pnpm dev
```

Use Node 22 (`.nvmrc`): Tailwind's native binary needs Node 20 or newer.

`pnpm build` writes the docs site to `docs/` (GitHub Pages) and the package to `dist/`.
