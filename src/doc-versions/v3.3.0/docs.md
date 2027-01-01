<script>
	import Demo from './demo.svelte';
	import MediaDemo from './media-demo.svelte';
	import PromptDemo from './prompt-demo.svelte';
	import ToastDemo from './toast-demo.svelte';
</script>

<svelte:head>

<title>microkit</title>
<meta property="og:type" content="website" />
<meta property="og:title" content="microkit" />
</svelte:head>

# microkit

Svelte 5 forms with less wiring. `ukit()`, the package's default export, takes the same options as [`@steveesamson/microform`](https://steveesamson.github.io/microform) and returns ready-made field components already wired to the form. Each draws its own label, error and hint, so you write no `{@attach form(...)}`, `bind:values` or `{#if errors.x}`. They're styled with Tailwind CSS and daisyUI.

## Install

```bash
pnpm add @steveesamson/microform @steveesamson/microkit
```

The components are styled with Tailwind CSS v4 and daisyUI 5, which your app provides. In your app's CSS, load both and point Tailwind at the kit so it generates the classes the components use:

```css
@import 'tailwindcss';
@plugin 'daisyui';
@source '../node_modules/@steveesamson/microkit/dist';
```

Adjust the `@source` path to where your CSS file sits. `RichEditor` brings its own editor styles.

Peer dependencies: `svelte` 5.29 or later, `@steveesamson/microform` 2.3.1 or later, `tailwindcss` 4 and `daisyui` 5.

### Upgrading from 2.x

microform 2.3 moved from actions to [attachments](https://svelte.dev/docs/svelte/@attach), and microkit 3 follows it:

- **Needs microform 2.3.1 and Svelte 5.29.** Update both: `pnpm add @steveesamson/microform@latest svelte@latest`.
- **`field` is an attachment.** Change `<input use:field={{ validations: ['required'] }} />` to `<input {@attach field({ validations: ['required'] })} />`, or `{@attach field()}` without options.
- Nothing else changes: `<Form onsubmit={save}>` and the fields take the same props as before.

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
- `values` and `errors` come back read-only, for showing or hiding parts of the form: `{#if values.newsletter}`. `sanity`, `reset` and `files` (the media list) come back too, and `field`, microform's `form` attachment, for a custom input inside `<Form>`:

```svelte
<Form onsubmit={save}>
	<input name="nickname" {@attach field({ validations: ['required'] })} />
</Form>
```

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

The [demo](kit) is a full form built this way.

## Try it

The form below is one `ukit()` form with every field in it. Fill it in and submit to see the values the form collects.

<Demo />

## Common props

The field components share these props:

| Prop          | Type          | Default     | Description                                                                                     |
| ------------- | ------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| `name`        | `string`      | required    | The key the value is stored under in `values`. Must be a key of `data` when you gave `data`.    |
| `label`       | `string`      | from `name` | Text above the field. Without it, `name` is turned into a label.                                |
| `labeless`    | `boolean`     | `false`     | Hide the label.                                                                                 |
| `subText`     | `string`      | none        | Hint text under the field.                                                                      |
| `validations` | `Validator[]` | `[]`        | Rules such as `'required'`, `'email'` or `'maxlen:50'`. A `required` field gets a red asterisk. |
| `value`       | `string`      | none        | Starting value, written to `values` when the field mounts.                                      |
| `class`       | `ClassValue`  | none        | Extra classes for the field element.                                                            |

Each field comes from `ukit()` and goes inside its `<Form>`. The examples below leave out the `ukit()` call:

```svelte
<script lang="ts">
	const { Form, Input, Select, Textarea, FormButtons } = ukit({ data: { email: '', country: '' } });
</script>
```

The other components, `ImageForm`, `VideoForm`, `DocumentForm`, `Dialog`, `Prompt`, `Toast`, `ImageGallery`, `Scrollable` and `ScrollableWrapper`, are named exports of `@steveesamson/microkit`, as is `submitter`, for saving a form with a `RichEditor`. Icons are a subpath export, one file each: `import Envelope from '@steveesamson/microkit/icons/envelope.svelte'`.

## Accessibility

The components are made to meet WCAG 2.2 AA with daisyUI's `light` and `dark` themes. With a theme of your own, check its colours.

- **Fields.** A screen reader is told a field's label, its hint (`subText`), that it is required, and its error. An error is announced once: when the typing stops for a second, or when the field is left. What you set yourself on an `Input` (`aria-describedby`, `aria-invalid`, `aria-required`) stays.
- **Dialogs.** `Dialog` and `Prompt` are named by their `title`, so make it say what they are for. They hold the keyboard while they are open and give it back. A tall one scrolls, so nothing can stick out of its box. If yours has to, such as a menu, pass `Dialog` the class `overflow-visible!` and keep it short.
- **Busy.** `FormButtons` announces `busyText`, and the keyboard keeps its place, also when the form is reset after it is saved.
- **Radio groups** have the role `radiogroup`, not `group`: a test that looks for one by its role has to ask for that.

What is left to you:

- Set [`autocomplete`](#input) on fields that ask people about themselves.
- Give each image of an [`ImageGallery`](#imagegallery) an `alt`.
- Keep a `Toast`'s errors on the screen with [`keepErrors`](#toast), or show them by the form too. An open dialog covers the toast.

## Input

One component for every kind of `<input>`. `type` picks the field, and the props it takes:

- left out, or `text`, `email`, `number`, `date`, `time`, `tel`, `url`, `color` or `range`: a text-like field
- `password`: a password field with a show/hide toggle
- `file`: a drop area that also opens the file picker when clicked. Pass `accept` and `multiple` as on any file input; dropped files are checked against `accept` too. The drop area's text names what `accept` asks for and how many, e.g. "Drop a document here" for `accept=".pdf,.docx"` or "Drop images here" for `accept="image/*" multiple`; mixed or unknown types say "file". `placeholder` replaces it. Under that text, the drop area lists what `accept` allows: ".pdf, .docx". While files are dragged over it, its border turns red if none of them would be accepted. Each file goes into `values.media`, which then shows as a list in place of the drop area, with a button to remove each one. The value is the files' names, and the files come to submit in `files`.
- `hidden`: a hidden value
- `radio`: one choice from a group
- `checkbox`: several choices from a group

The props are typed by `type`, so your editor only suggests the ones that apply: `items` is required for `radio` and `checkbox`, and `labelKey` and `valueKey` must be keys of your items.

| Prop           | Type            | Default  | Description                                                                                                                             |
| -------------- | --------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `type`         | `TextInputType` | `'text'` | `text`, `email`, `number`, `date`, `time`, `tel`, `url`, `color` or `range`.                                                            |
| `placeholder`  | `string`        | `''`     | Placeholder text.                                                                                                                       |
| `iconBefore`   | `IconType`      | none     | Icon at the start of the field.                                                                                                         |
| `iconAfter`    | `IconType`      | none     | Icon at the end of the field.                                                                                                           |
| `oniconBefore` | `() => void`    | none     | Turns `iconBefore` into a button.                                                                                                       |
| `oniconAfter`  | `() => void`    | none     | Turns `iconAfter` into a button.                                                                                                        |
| `autocomplete` | `string`        | `'off'`  | What a browser may fill in, e.g. `'email'`. A `password` takes it too: `'current-password'` to sign in, `'new-password'` to choose one. |

Any other attribute, such as `min`, `max`, `step` or `oninput`, goes onto the `<input>`. The component also exposes `reset()`, which clears the input. Get it with `bind:this`.

```svelte
<Input
	name="email"
	label="Email"
	iconBefore={{ Icon: Envelope, label: 'email', presentation: true }}
	validations={['required', 'email']}
/>
<Input name="password" type="password" validations={['required', 'minlen:8']} />
```

`autocomplete` is the HTML attribute: [its values](https://developer.mozilla.org/docs/Web/HTML/Reference/Attributes/autocomplete). Set it on every field that asks people about themselves.

An `IconType` is `{ Icon, label, size?, class?, disable?, presentation? }`. `Icon` is any icon component, such as those under `@steveesamson/microkit/icons/`. Import one by its file name, `@steveesamson/microkit/icons/envelope.svelte`; the extension can be left out (up to 3.0.1, it had to be). Set `presentation: true` for a decorative icon, or `disable: true` to grey out an icon button.

### Radio groups

`type="radio"`. One choice from a group, drawn inside a bordered box. The value is the chosen item's value.

| Prop       | Type                 | Default   | Description                                        |
| ---------- | -------------------- | --------- | -------------------------------------------------- |
| `items`    | `T[]`                | required  | The choices: any objects.                          |
| `labelKey` | `keyof T`            | `'label'` | Item key shown next to each radio.                 |
| `valueKey` | `keyof T`            | `'value'` | Item key used as the value. Values must be unique. |
| `value`    | `string`             | none      | The choice selected at start.                      |
| `inline`   | `boolean`            | `false`   | Lay the choices out in a row.                      |
| `onchange` | `(e: Event) => void` | none      | Called when the choice changes.                    |

```svelte
<Input type="radio" name="beverage" items={beverages} inline validations={['required']} />
```

### Checkbox groups

`type="checkbox"`. Several choices from a group. The value is the checked values joined by commas, e.g. `'jrice,pando'`.

| Prop       | Type                   | Default   | Description                                                |
| ---------- | ---------------------- | --------- | ---------------------------------------------------------- |
| `items`    | `T[]`                  | required  | The choices: any objects.                                  |
| `labelKey` | `keyof T`              | `'label'` | Item key shown next to each checkbox.                      |
| `valueKey` | `keyof T`              | `'value'` | Item key used as the value. Values must be unique.         |
| `value`    | `string` or `string[]` | none      | Checked at start: `'jrice,pando'` or `['jrice', 'pando']`. |
| `inline`   | `boolean`              | `false`   | Lay the choices out in a row.                              |
| `onchange` | `(e: Event) => void`   | none      | Called when a choice is checked or unchecked.              |

```svelte
<Input type="checkbox" name="favfoods" items={foods} inline />
```

## Textarea

A multi-line text field.

| Prop           | Type                         | Default | Description                                          |
| -------------- | ---------------------------- | ------- | ---------------------------------------------------- |
| `rows`         | `number`                     | `6`     | Visible rows.                                        |
| `placeholder`  | `string`                     | `''`    | Placeholder text.                                    |
| `autocomplete` | `string`                     | `'off'` | What a browser may fill in, e.g. `'street-address'`. |
| `onkeydown`    | `(e: KeyboardEvent) => void` | none    | Key handler.                                         |

```svelte
<Textarea name="comment" rows={3} validations={['maxlen:200']} />
```

## Select

A dropdown built from a list of items.

| Prop           | Type       | Default   | Description                                               |
| -------------- | ---------- | --------- | --------------------------------------------------------- |
| `items`        | `Params[]` | `[]`      | The options.                                              |
| `labelKey`     | `string`   | `'label'` | Item key shown as the option text.                        |
| `valueKey`     | `string`   | `'value'` | Item key used as the option value. Values must be unique. |
| `placeholder`  | `string`   | `''`      | Text of the empty first option.                           |
| `autocomplete` | `string`   | none      | What a browser may fill in, e.g. `'country'`.             |

```svelte
<Select
	name="country"
	items={[
		{ name: 'Nigeria', code: 'NG' },
		{ name: 'Ghana', code: 'GH' }
	]}
	labelKey="name"
	valueKey="code"
	placeholder="Pick a country"
/>
```

## RichText

A content-editable field that grows with its text and stores HTML.

| Prop          | Type     | Default | Description                     |
| ------------- | -------- | ------- | ------------------------------- |
| `placeholder` | `string` | `''`    | Shown while the field is empty. |

```svelte
<RichText name="bio" placeholder="A line or two about you" />
```

## ReadOnly

Shows a value as plain text in the same layout as the other fields. It isn't connected to the form: its value isn't collected, and its `name` needn't be a key of `data`.

```svelte
<ReadOnly name="member_id" label="Member ID" value="MF-00042" />
```

## RichEditor

A Quill editor whose toolbar can insert images, videos, documents and code blocks. The HTML is stored under `name` and the Quill delta as JSON under `` `${name}_json` ``.

The editor keeps the form's `files` up to date, like a file field:

- Files picked from the device in its dialogs go on it, so your submit handler gets them in `files.pendings`, each by its `blob:` URL, and shown in the editor by that URL until uploaded. Removing an embed takes its files off the form again.
- Uploaded files taken out of the editor, however their embed went (its remove button, Delete, cut), go in `files.removed`, by URL, for your app to delete once the form is saved. That list follows what is in the editor: a file put back by undo leaves it again. `files` comes to the submit handler even when the only change is a removal.

Saving such a form takes three steps, which `submitter` (described below) runs in order: upload the files and put their URLs in place of the `blob:` ones, in the HTML and the JSON alike, save, then delete the files in `files.removed`:

```svelte
<script lang="ts">
	import ukit, { submitter } from '@steveesamson/microkit';
	import type { FormSubmitData, FormValues } from '@steveesamson/microform';

	const { Form, RichEditor, reset } = ukit();

	// Your upload: sends files.pendings and returns data with the uploaded URLs in place.
	const upload = (submitted: FormSubmitData) => uploadFiles(submitted);
	const save = (data: FormValues) => saveArticle(data);

	const onsubmit = (submitted: FormSubmitData) =>
		submitter(submitted)
			.upload(upload)
			.save(save)
			.remove(async () => {
				await deleteFiles([...(submitted.files?.removed ?? [])]);
				reset(); // saved: also frees the blob: previews and forgets files.removed
			});
</script>

<Form {onsubmit}>
	<RichEditor name="article" tools={[{ type: 'image', multiple: true }]} />
</Form>
```

| Prop          | Type          | Default | Description                                                                                                                                                        |
| ------------- | ------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tools`       | `Tool[]`      | `[]`    | Extra toolbar buttons, e.g. `{ type: 'image', multiple: true }`. `type` is `image`, `video`, `document` or `code`. `multiple` lets that dialog take several items. |
| `placeholder` | `string`      | `''`    | Shown while the editor is empty.                                                                                                                                   |
| `toolBarEl`   | `HTMLElement` | none    | Use this element as the toolbar instead of the built-in one.                                                                                                       |
| `onchange`    | `() => void`  | none    | Called after every change.                                                                                                                                         |

```svelte
<RichEditor
	name="article"
	tools={[
		{ type: 'image', multiple: true },
		{ type: 'video' },
		{ type: 'document' },
		{ type: 'code' }
	]}
	validations={['required']}
/>
```

> **Fixed in 3.2.2.** In 3.2.1 and earlier, bundlers such as Vite left out the parts of the editor that show images, videos, documents and code blocks, because the package did not say it needed them. The toolbar and its dialogs worked, but what they inserted did not show. If that happens in your app, upgrade. There is nothing to change in your code.

Embeds size themselves by the editor's width, not the screen's. In an editor narrower than 35rem (560px) they run edge to edge, with square corners; from 35rem they take 75% of its width, centred, with rounded corners.

An image embed with several images shows them in a grid of up to four; with more than four, a "View all" overlay covers the grid. Clicking the overlay opens a gallery of every image, and clicking a tile opens it on that image. The gallery pages with its arrow buttons, the arrow keys or its thumbnails.

Pasting a single link embeds it, in place of any selected text, when the editor has the matching tool:

- a video from YouTube, Vimeo, TikTok, Facebook or Instagram becomes a video (needs `video`);
- a link to an image file (`.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.bmp`, `.svg`, `.avif`, `.ico`) becomes an image (needs `image`);
- a link to a document (`.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.ppt`, `.pptx`, `.odt`, `.ods`, `.odp`, `.rtf`, `.txt`, `.csv`, `.md`) becomes a document (needs `document`).

Several links can be pasted at once, separated by spaces, line breaks, commas or semicolons; they go in in the order pasted. Documents in a row always share one embed, shown together in a wrapping panel. Images in a row share one embed, a grid, when the `image` tool has `multiple`, and get one each otherwise. Each video gets its own embed. Links that are not media, or whose tool the editor lacks, go in as clickable links in their place: one alone stays in the line, like typed text, and several each get a line of their own.

Only `http(s)://` links count: a paste with other words in it (say, a sentence around a link) is left to the editor as plain text. A pasted link is stored as a `{ type: 'url' }` media item: there is nothing to upload.

## FormButtons

A Cancel button and a submit button. The submit button is disabled until the form is valid, and shows a spinner while `busy`. Cancel resets the form.

| Prop       | Type                 | Default     | Description                                                                                                                 |
| ---------- | -------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------- |
| `label`    | `string`             | required    | Submit button text.                                                                                                         |
| `Icon`     | `Component`          | required    | Submit button icon.                                                                                                         |
| `ok`       | `boolean`            | `sanity.ok` | Enables the submit button. Defaults to the form being valid.                                                                |
| `busy`     | `boolean`            | `false`     | Show the spinner and `busyText` on the submit button, which then does nothing. It stays in place, so the keyboard does too. |
| `busyText` | `string`             | `'Busy...'` | Text next to the spinner.                                                                                                   |
| `oncancel` | `() => void`         | `reset`     | Cancel button handler. Defaults to resetting the form.                                                                      |
| `onsubmit` | `(e: Event) => void` | none        | Without it, the submit button submits the form. With it, the button is a plain button that calls this.                      |

```svelte
<FormButtons label="Save" Icon={CheckmarkCircled} busy={saving} />
```

## Media forms

`image-form.svelte`, `video-form.svelte` and `document-form.svelte` collect media for an embed. Each runs its own `microform` and has a list of what was added. Items can be added from a URL or from the device, and each can be removed (with a confirmation). The rich editor's dialogs use these forms.

The three share these props:

| Prop            | Type                     | Default     | Description                                                                                  |
| --------------- | ------------------------ | ----------- | -------------------------------------------------------------------------------------------- |
| `onsubmit`      | `(data: Params) => void` | required    | Gets `{ id, caption, media, files }`.                                                        |
| `oncancel`      | `() => void`             | required    | Cancel button handler.                                                                       |
| `multiple`      | `boolean`                | `false`     | Allow several items. Without it, the inputs hide once one item is added.                     |
| `caption`       | `boolean`                | `false`     | Show a caption field once something is added.                                                |
| `actionLabel`   | `string`                 | `'Insert'`  | Submit button text (`'Attach'` for documents).                                               |
| `defaultValues` | `Params`                 | source: URL | Starting values. `type` picks the source, `'url'` or `'file'` (documents start on `'file'`). |

Each item in `media` is `{ url, type, kind, fileType, fileName? }`, and each appears once. `type` is `'url'` or `'file'`. A device file's `url` is a local `blob:` preview. `files` holds those device files, still to be uploaded, each once. Match a file to its media item by `fileName`.

### ImageForm

Accepts `.png`, `.jpg`, `.jpeg`, `.bmp` and `.gif` up to 3 MB.

<MediaDemo kind="image" />

```svelte
<ImageForm multiple caption onsubmit={insert} oncancel={close} />
```

### VideoForm

Takes links from supported video sites: YouTube, Vimeo, TikTok, Facebook and Instagram. Other links are rejected with "Unsupported video link".

| Prop          | Type      | Default | Description                                                                                                     |
| ------------- | --------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `allowUpload` | `boolean` | `false` | Also offer "From Device". Device videos can be `.mp4`, `.webm`, `.mov`, `.avi`, `.wmv` or `.mkv`, up to 1.5 GB. |

<MediaDemo kind="video" />

```svelte
<VideoForm allowUpload caption onsubmit={insert} oncancel={close} />
```

### DocumentForm

Accepts `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.txt`, `.csv`, `.conf` and `.properties` up to 3 MB. Each document in the list shows an icon for its file type.

| Prop   | Type     | Default                                      | Description                                                  |
| ------ | -------- | -------------------------------------------- | ------------------------------------------------------------ |
| `hint` | `string` | `'Drop a document here, or click to choose'` | Drop area text (`'Drop documents here, …'` when `multiple`). |

<MediaDemo kind="document" />

```svelte
<DocumentForm multiple caption onsubmit={attach} oncancel={close} />
```

## Dialog

A modal built on the native `<dialog>`, with a title bar and a close button. Escape and the close button call `onclose`; set `show` back to `false` there.

| Prop              | Type         | Default  | Description                                                                                         |
| ----------------- | ------------ | -------- | --------------------------------------------------------------------------------------------------- |
| `title`           | `string`     | required | Shown in the title bar.                                                                             |
| `show`            | `boolean`    | `false`  | Opens and closes the dialog.                                                                        |
| `onclose`         | `() => void` | required | Called on Escape, the close button and, with `closeOnBackdrop`, a click outside the box.            |
| `class`           | `ClassValue` | none     | Extra classes for the box, e.g. `w-11/12 max-w-5xl` to make it wider.                               |
| `closeOnBackdrop` | `boolean`    | `false`  | Close on a click outside the box. Off by default, so a stray click doesn't lose a half-filled form. |
| `headerExtra`     | `Snippet`    | none     | Extra content in the title bar, before the close button, e.g. a counter.                            |

```svelte
<Dialog title="Images" {show} onclose={() => (show = false)} closeOnBackdrop class="max-w-5xl">
	{#snippet headerExtra()}<span>{index + 1} of {count}</span>{/snippet}
	<img src={current} alt="" />
</Dialog>
```

## Prompt

A yes-or-no question in a modal, for confirming an action before it runs. Like `Dialog`, it is built on the native `<dialog>`, so the page behind it can't be used until it is answered.

<PromptDemo />

| Prop       | Type         | Default          | Description                                                     |
| ---------- | ------------ | ---------------- | --------------------------------------------------------------- |
| `title`    | `string`     | `'Prompt title'` | The question, in bold above the text.                           |
| `show`     | `boolean`    | `false`          | Opens and closes the prompt.                                    |
| `yesLabel` | `string`     | `'Proceed'`      | Text of the confirm button.                                     |
| `noLabel`  | `string`     | `'Cancel'`       | Text of the cancel button.                                      |
| `onyes`    | `() => void` | none             | Called when the confirm button is clicked.                      |
| `onno`     | `() => void` | none             | Called when the cancel button is clicked, or Escape is pressed. |
| `children` | `Snippet`    | required         | The text under the title: what happens if the answer is yes.    |

- **Close it yourself.** Neither button closes the prompt: set `show` back to `false` in both `onyes` and `onno`.
- A click outside the box does nothing, so a question can't be dismissed by accident.
- The text goes in a `<p>`. Keep to inline content such as `<strong>` or a link, not lists, headings or other paragraphs.

### Asking before an action

Open the prompt where the action would have run, and run the action in `onyes`:

```svelte
<script lang="ts">
	import { Prompt } from '@steveesamson/microkit';

	const { onsignout }: { onsignout: () => void } = $props();
	let asking = $state(false);

	const signOut = () => {
		asking = false;
		onsignout();
	};
</script>

<button type="button" class="btn" onclick={() => (asking = true)}>Sign out</button>

<Prompt
	title="Sign out?"
	yesLabel="Sign out"
	noLabel="Stay"
	show={asking}
	onyes={signOut}
	onno={() => (asking = false)}
>
	You will need your password to sign in again.
</Prompt>
```

### One prompt for a list

A list needs one prompt, not one per row. Keep the item being asked about in state: the prompt is open while there is one, and its text can name it. The demo above works this way.

```svelte
<script lang="ts">
	import { Prompt } from '@steveesamson/microkit';

	type User = { id: number; name: string };
	let { users = $bindable() }: { users: User[] } = $props();
	let leaving = $state<User>();

	const remove = () => {
		users = users.filter((user) => user.id !== leaving?.id);
		leaving = undefined;
	};
</script>

{#each users as user (user.id)}
	<p>
		{user.name}
		<button type="button" class="btn btn-sm" onclick={() => (leaving = user)}>Remove</button>
	</p>
{/each}

<Prompt
	title="Remove this user?"
	yesLabel="Remove"
	show={!!leaving}
	onyes={remove}
	onno={() => (leaving = undefined)}
>
	<strong>{leaving?.name}</strong> will lose access to this project.
</Prompt>
```

### Confirming before a form is saved

Hold what was submitted until the answer, then save it. The form keeps its values if the answer is no:

```svelte
<script lang="ts">
	import ukit, { Prompt } from '@steveesamson/microkit';
	import CheckmarkCircled from '@steveesamson/microkit/icons/checkmark-circled.svelte';
	import type { FormSubmitData } from '@steveesamson/microform';

	const { onsend }: { onsend: (data: FormSubmitData['data']) => void } = $props();
	const { Form, Textarea, FormButtons } = ukit({ data: { message: '' } });
	let pending = $state.raw<FormSubmitData>();

	const ask = (submitted: FormSubmitData) => {
		pending = submitted;
	};
	const send = () => {
		if (pending) onsend(pending.data);
		pending = undefined;
	};
</script>

<Form onsubmit={ask}>
	<Textarea name="message" validations={['required']} />
	<FormButtons Icon={CheckmarkCircled} label="Send" />
</Form>

<Prompt
	title="Send to everyone?"
	yesLabel="Send"
	noLabel="Keep editing"
	show={!!pending}
	onyes={send}
	onno={() => (pending = undefined)}
>
	This message goes to every member and can't be unsent.
</Prompt>
```

To tell the user how the action went, follow the prompt with a [toast](#toast-after-a-prompt).

## ImageGallery

Pages through images in a `Dialog`, with previous and next buttons, the left and right arrow keys, and a strip of thumbnails. With a single image, only the image shows. Give each image an `alt` that says what it shows, for people who cannot see it: `{ ...media, alt: 'A boat on a lake' }`. Without one, its file name is read.

| Prop      | Type                 | Default    | Description                                                                               |
| --------- | -------------------- | ---------- | ----------------------------------------------------------------------------------------- |
| `media`   | `PreviewableMedia[]` | required   | The images. The type comes from `@steveesamson/microform`. Each `url` must be unique.     |
| `start`   | `number`             | `0`        | Which image shows first on opening, by position in `media`.                               |
| `caption` | `string`             | `'Images'` | Shown in the title bar.                                                                   |
| `show`    | `boolean`            | `false`    | Opens and closes the gallery.                                                             |
| `onclose` | `() => void`         | required   | Called on Escape, the close button and a click outside. Set `show` back to `false` there. |

```svelte
<ImageGallery media={images} start={2} caption="Holiday" {show} onclose={() => (show = false)} />
```

## Scrollable and ScrollableWrapper

`Scrollable` is an area that scrolls vertically and can load more as it nears the end. `ScrollableWrapper` is a full-height column to put it in, along with anything that should stay put, such as a header. The wrapper takes its height from its parent, so the parent needs one.

`ScrollableWrapper` takes `children` and `class`. `Scrollable` takes:

| Prop        | Type          | Default  | Description                                                                                                         |
| ----------- | ------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `onmore`    | `() => void`  | none     | Called on each scroll event within `threshold` of the end, so it can run several times: ignore calls while loading. |
| `threshold` | `number`      | `0`      | How far from the end, in pixels, `onmore` starts being called.                                                      |
| `scroller`  | `HTMLElement` | none     | The scrolling element, with `bind:scroller`.                                                                        |
| `class`     | `ClassValue`  | none     | Extra classes for the scrolling element.                                                                            |
| `children`  | `Snippet`     | required | The content.                                                                                                        |

Set the CSS variable `--scrollable-height` to give `Scrollable` a height of its own.

```svelte
<div class="h-96">
	<ScrollableWrapper>
		<header>Messages</header>
		<Scrollable threshold={100} onmore={loadMore}>
			{#each messages as message (message.id)}<p>{message.text}</p>{/each}
		</Scrollable>
	</ScrollableWrapper>
</div>
```

## Toast

A short message at the bottom of the screen, for the outcome of an action. It shows an event that any component can set, without passing the message up to where the toast is. The easiest way to make one is [svesta](https://steveesamson.github.io/svesta)'s `useEvents`, which the examples below use: `pnpm add svesta`. It isn't required: see [Toast without svesta](#toast-without-svesta).

<ToastDemo />

| Prop         | Type         | Default  | Description                                                           |
| ------------ | ------------ | -------- | --------------------------------------------------------------------- |
| `toast`      | `ToastEvent` | required | The event to show: its `value` as a success, its `error` as an error. |
| `keepErrors` | `boolean`    | `false`  | Keep an error until it is closed.                                     |

A `ToastEvent` is `{ value?: string, error?: string, clear() }`. svesta's `useEvents<string>('toast')` returns one. Its type parameter is the type of the message, so it is `string`, whatever the event is called.

### Setting it up

Put one `Toast` near the root of your app, such as in the root layout, and give it the event:

```svelte
<!-- +layout.svelte -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Toast } from '@steveesamson/microkit';
	import { useEvents } from 'svesta';

	const { children }: { children: Snippet } = $props();
	const toast = useEvents<string>('toast');
</script>

{@render children()}
<Toast {toast} />
```

### Showing a message

In any component, get the event by the same name and set it. `value` shows a success and `error` shows an error:

```svelte
<script lang="ts">
	import { useEvents } from 'svesta';

	const toast = useEvents<string>('toast');
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(location.href);
			toast.value = 'Link copied.';
		} catch {
			toast.error = 'The link could not be copied.';
		}
	};
</script>

<button type="button" class="btn" onclick={copy}>Copy link</button>
```

- The message goes away after 10 seconds, or when it is clicked. While the mouse or the keyboard is on it, it stays, and then gets its 10 seconds again. With `keepErrors`, an error stays until it is closed: someone may need longer than that to read it. To take it away sooner, call `toast.clear()`.
- There is one message at a time. Setting `value` drops the `error` and the other way round, and a new message replaces the one showing and gets its own 10 seconds.
- With the `Toast` in the root layout, a message set just before going to another page still shows there.
- `Toast` clears the event when a message goes away and when it unmounts.
- An open `Dialog` or `Prompt` covers the toast, as the browser puts modals above everything else. Close it before setting the message.

### Toast after saving a form

```svelte
<script lang="ts">
	import ukit from '@steveesamson/microkit';
	import CheckmarkCircled from '@steveesamson/microkit/icons/checkmark-circled.svelte';
	import type { FormSubmitData } from '@steveesamson/microform';
	import { useEvents } from 'svesta';

	const toast = useEvents<string>('toast');
	const { Form, Input, FormButtons } = ukit({ data: { name: '', email: '' } });
	let busy = $state(false);

	const save = async ({ data }: FormSubmitData) => {
		busy = true;
		try {
			const response = await fetch('/api/profile', { method: 'PUT', body: JSON.stringify(data) });
			if (response.ok) toast.value = 'Profile updated.';
			else toast.error = 'Your profile could not be updated.';
		} catch {
			toast.error = 'You seem to be offline. Try again later.';
		} finally {
			busy = false;
		}
	};
</script>

<Form onsubmit={save}>
	<Input name="name" validations={['required']} />
	<Input name="email" validations={['required', 'email']} />
	<FormButtons Icon={CheckmarkCircled} label="Save" {busy} />
</Form>
```

### Toast after a prompt

Close the prompt first, so it doesn't cover the message:

```svelte
<script lang="ts">
	import { Prompt } from '@steveesamson/microkit';
	import { useEvents } from 'svesta';

	const { id }: { id: string } = $props();
	const toast = useEvents<string>('toast');
	let asking = $state(false);

	const remove = async () => {
		asking = false;
		const response = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
		if (response.ok) toast.value = 'Article deleted.';
		else toast.error = 'The article could not be deleted.';
	};
</script>

<button type="button" class="btn" onclick={() => (asking = true)}>Delete</button>

<Prompt
	title="Delete this article?"
	yesLabel="Delete"
	show={asking}
	onyes={remove}
	onno={() => (asking = false)}
>
	Its comments are deleted with it.
</Prompt>
```

### Toast without svesta

Any object with the shape of `ToastEvent` works. It must be reactive, or the toast won't update, so build it with `$state` in a `.svelte.ts` file:

```ts
// toast.svelte.ts
import type { ToastEvent } from '@steveesamson/microkit';

class AppToast implements ToastEvent {
	value = $state<string>();
	error = $state<string>();

	success(message: string) {
		this.clear();
		this.value = message;
	}
	fail(message: string) {
		this.clear();
		this.error = message;
	}
	clear() {
		this.value = undefined;
		this.error = undefined;
	}
}

export const toast = new AppToast();
```

Give it to the `Toast` in the root layout, `<Toast {toast} />`, and import it wherever a message is set: `toast.success('Profile updated.')`.

## submitter

`submitter(submitted).upload(upload).save(save).remove(remove)` runs a submit through three stages in order, and is a promise that settles once they have run. It only runs them: what each does is yours.

| Stage    | Type                                        | Runs                                                                                                   |
| -------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `upload` | `(submitted: FormSubmitData) => FormValues` | First, with `{ data, files }`. Uploads `files.pendings` and returns the values with the uploaded URLs. |
| `save`   | `(data: FormValues) => unknown`             | Next, with what `upload` returned.                                                                     |
| `remove` | `(data: FormValues) => unknown`             | Last, with the same values. E.g. deletes the files in `files.removed`.                                 |

`.save(save)` already gives the promise; `.remove(remove)` is optional and goes straight onto it, in the same expression: the stages start once the chain is built, and adding `remove` later throws. Each stage may return a promise, which is awaited. A stage that throws stops the ones after it, and the promise rejects with its error.
