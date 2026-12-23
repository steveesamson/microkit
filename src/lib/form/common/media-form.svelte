<script lang="ts" module>
	import type { Params } from '@steveesamson/microform';

	/** Props every media form (image, video, document) accepts from its caller. */
	export type MediaFormProps = {
		actionLabel?: string;
		defaultValues?: Params;
		/** Show a caption field once something is added. */
		caption?: boolean;
		multiple?: boolean;
		oncancel: () => void;
		onsubmit: (data: Params) => void;
	};
</script>

<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import uForm from '@steveesamson/microform';
	import _uid from '../../utils/uid.js';
	import Input from '$lib/form/input.svelte';
	import FileInput from '$lib/form/in-memory-file-input.svelte';
	import FormButtons from '$lib/form/form-buttons.svelte';
	import MediaList from './media-list.svelte';
	import PlusCircled from '$lib/icons/plus-circled.svelte';
	import { dropCaption } from '$lib/form/common/accepts.js';
	import { isURL } from '@steveesamson/microform';
	import Download from '$lib/icons/download.svelte';
	import type {
		EmbedableMedia,
		FormSubmitData,
		IconComponent,
		IconType,
		MediaKind,
		MicroFormReturn,
		PreviewableMedia
	} from '$lib/types.js';

	type Props = MediaFormProps & {
		/** The kind given to links added from the URL field. */
		kind: MediaKind;
		/** Show the "From URL" / "From Device" choice. Without it, only links can be added. */
		allowUpload?: boolean;
		/** What one item is called, e.g. "image": used in the remove prompt. */
		noun: string;
		/** Heading above the list of added items. */
		listLabel: string;
		urlLabel: string;
		captionLabel: string;
		accept: string;
		maxFileSizeInMB: number;
		/** Label above the file picker; without it the picker has no label. */
		fileLabel?: string;
		/** Text in the drop area. Defaults to naming the kind and how many, e.g. "Drop images here, or click to choose". */
		hint?: string;
		/** The submit button's icon. Defaults to a download icon. */
		actionIcon?: Component<IconComponent>;
		/** Extra check for a valid URL: return an error message to reject it. */
		validateURL?: (url: string) => string | undefined;
		/** Renders the thumbnail for one item in the list; MediaList's default without it. */
		preview?: Snippet<[PreviewableMedia]>;
	};

	let {
		kind,
		allowUpload = true,
		noun,
		listLabel,
		urlLabel,
		captionLabel,
		accept,
		maxFileSizeInMB,
		fileLabel,
		hint,
		actionIcon = Download,
		validateURL,
		preview,
		defaultValues = { type: 'url' },
		multiple = false,
		caption = false,
		actionLabel = 'Insert',
		oncancel,
		onsubmit
	}: Props = $props();

	let { errors, values, submit, files, form } = $derived.by<MicroFormReturn>(() => {
		return uForm({
			data: defaultValues
		});
	});

	const dropHint = $derived(hint ?? dropCaption(noun, multiple));
	// The file field's name for screen readers when it shows no label: "Images", "Video".
	const fileFieldLabel = $derived(
		fileLabel ?? `${noun.charAt(0).toUpperCase()}${noun.slice(1)}${multiple ? 's' : ''}`
	);

	// The added items live in values.media, managed by microform's `files`.
	const media = $derived<PreviewableMedia[]>(values.media ?? []);
	let uploading = $state(false),
		canAddURL = $state(false),
		urlInput = $state<ReturnType<typeof Input>>();

	const sources = [
		{ name: 'From URL', value: 'url' },
		{ name: 'From Device', value: 'file' }
	];

	const isOk = $derived(media.length > 0);
	// Without `multiple`, one item is all the form takes: the inputs go away once it is added.
	const canAddMore = $derived(multiple || media.length === 0);
	const canAddCaption = $derived(caption && isOk);
	const showURL = $derived(!allowUpload || values.type === 'url');
	const iconAfter: IconType = $derived({
		Icon: PlusCircled,
		label: 'Add URL',
		disable: !canAddURL
	});

	const save = async ({ data, files: submitted }: FormSubmitData) => {
		const { caption, media = [] } = data;
		// The list is what's required: the URL and file inputs only feed it.
		if (!media.length) return;
		uploading = true;
		const embed: EmbedableMedia = { id: _uid(), caption, media };
		// `files`: the picked files still to upload, in list order; each matches a media item by fileName.
		const pending = Object.values(submitted?.pendings ?? {});
		const files = pending.map((m) => m.file).filter((file) => file !== undefined);
		onsubmit({ ...embed, files });
	};

	const onFiles = (picked: File[]) => {
		for (const file of picked) {
			files.add(file);
		}
	};

	const onURLInput = (e: Event) => {
		const url = (e.target as HTMLInputElement | null)?.value ?? '';
		if (!isURL(url)) {
			canAddURL = false;
			return;
		}
		const error = validateURL?.(url);
		canAddURL = !error;
		if (error) {
			errors.url = error;
		}
	};
	const onAddURL = () => {
		files.add(values.url, kind);
		urlInput?.reset();
		values.url = '';
		canAddURL = false;
	};
</script>

<form {@attach submit(save)}>
	{#if allowUpload && canAddMore}
		<Input
			type="radio"
			name="type"
			label="Source"
			items={sources}
			labelKey="name"
			valueKey="value"
			value={values.type}
			class="py-1"
			inline
			bind:errors
			bind:values
			{form}
		/>
	{/if}

	<MediaList {media} {noun} {preview} label={listLabel} onremove={files.remove} class="mt-2" />

	{#if !canAddMore}
		<!-- Single item already added: no more files or links. -->
	{:else if showURL}
		<Input
			name="url"
			label={urlLabel}
			placeholder="https://..."
			validations={['url']}
			bind:errors
			bind:values
			{form}
			{iconAfter}
			oninput={onURLInput}
			oniconAfter={onAddURL}
			bind:this={urlInput}
		/>
	{:else}
		<FileInput
			name="files"
			label={fileFieldLabel}
			labeless={!fileLabel}
			caption={dropHint}
			{accept}
			{maxFileSizeInMB}
			{multiple}
			onfiles={onFiles}
			bind:errors
			bind:values
			{form}
		/>
	{/if}

	{#if canAddCaption}
		<Input
			value={values.caption}
			name="caption"
			label={captionLabel}
			placeholder="Caption"
			validations={['maxlen:50']}
			bind:errors
			bind:values
			{form}
		/>
	{/if}
	<FormButtons busy={uploading} Icon={actionIcon} ok={isOk} label={actionLabel} {oncancel} />
</form>
