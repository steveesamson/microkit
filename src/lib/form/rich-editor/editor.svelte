<script lang="ts" module>
	import { fieldBorder } from '$lib/form/common/field-style.js';
	import type QuillType from 'quill';
	/** Which media dialogs accept several items at once. */
	export type MultipleTools = Partial<Record<'video' | 'image' | 'document', boolean>>;
	export type Content = {
		html?: string;
		json?: string;
		// text?: string;
	};
	// export type ChangeArg = {
	// 	[key: string]: Content;
	// };
	declare global {
		interface Window {
			Quill: typeof QuillType;
		}
	}
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type Toolbar from 'quill/modules/toolbar.js';
	import hljs from 'highlight.js';
	import ToolBar from './editor-tool-bar.svelte';
	import Keys from '$lib/utils/keys.js';
	import type { Params } from '@steveesamson/microform';
	import type { FormAction, Validator } from '$lib/types.js';
	import { targetFrom } from '$lib/utils/events.js';
	// import type { MediaDialog } from '$lib/common/file-dialog.svelte';
	import FileDialog, { type MediaDialog } from '$lib/common/file-dialog.svelte';
	import type { ClickData, EmbedableMedia, MediaKind, PreviewableMedia } from '$lib/types.js';
	import { hydrateMedia } from '$lib/utils/media.svelte.js';
	import Prompt from '$lib/common/prompt.svelte';
	import ImageGallery from '$lib/common/image-gallery.svelte';
	import type { fieldAria } from '$lib/form/common/field-aria.js';
	import { namePickers } from '$lib/utils/quill/name-pickers.js';
	import { embeddedFileUrls, readEmbed, trackRemovedUploads } from '$lib/utils/quill/embed-data.js';
	import { planPaste, type MediaBlot } from '$lib/utils/media-url.js';
	import uid from '$lib/utils/uid.js';

	type Props = {
		/** Id of the field's label, which names the editing area. */
		labelledby?: string;
		/** What fieldAria() gives for the field: put on the editing area, which Quill makes. */
		aria?: Partial<ReturnType<typeof fieldAria>>;
		form: FormAction;
		validations?: Validator[];
		hasError?: boolean;
		content: Content;
		label?: string;
		name: string;
		placeholder: string;
		video?: boolean;
		image?: boolean;
		document?: boolean;
		code?: boolean;
		link?: boolean;
		quote?: boolean;
		multiple?: MultipleTools;
		toolBarEl?: HTMLElement;
		/**
		 * Takes a file picked in a media dialog onto the form, returning its media item for the
		 * embed. Without it, the dialog's own item is used and the file is only shown.
		 */
		onfile?: (file: File, kind: MediaKind) => PreviewableMedia | undefined;
		/** Takes a file onfile gave back off the form, once no embed in the editor holds it. */
		onfileremoved?: (media: PreviewableMedia) => void;
		/**
		 * Uploaded files that were in the editor and are not any more, to delete: every one so far,
		 * each time the list changes. A file put back (say, by undo) leaves the list.
		 */
		onremoved?: (media: PreviewableMedia[]) => void;
		onready?: (editor: Element) => void;
		onchange?: (a: Content) => void;
		onvideo?: () => void;
		onimage?: () => void;
		oncode?: () => void;
		ondocument?: () => void;
	};

	let {
		labelledby,
		aria = {},
		form,
		validations,
		content,
		name,
		label,
		placeholder,
		video = false,
		image = false,
		document: doc = false,
		code = false,
		link = false,
		quote = false,
		multiple = {},
		hasError = false,
		toolBarEl,
		onchange,
		onfile,
		onfileremoved,
		onremoved,
		onready,
		oncode = insertCode,
		onimage = insertImage,
		onvideo = insertVideo,
		ondocument = insertDocument
	}: Props = $props();

	let toolbar = $derived<HTMLElement | undefined>(toolBarEl);
	let quill = $state<QuillType>(),
		editor = $state<HTMLElement>();
	// Set once Quill has made it: what the field says about itself can change after that.
	let editingArea = $state<Element>();
	$effect(() => {
		for (const [attribute, value] of Object.entries(aria)) {
			if (value == null) editingArea?.removeAttribute(attribute);
			else editingArea?.setAttribute(attribute, String(value));
		}
	});

	let deletingMedia = $state<ClickData>();
	let captureMedia = $state<MediaDialog>();
	const trackRemoved = trackRemovedUploads();
	/** What onremoved was last given, to call it again only on a change. */
	let reportedRemoved = '';
	/**
	 * Reports uploaded files taken out of the editor since it opened, through onremoved. Worked
	 * out from the contents, so it holds however an embed went (its remove button, Delete, cut)
	 * and when undo brings it back.
	 */
	/** The device files onfile put on the form for this editor, by their `blob:` URL. */
	// Bookkeeping only, never shown: no need for a reactive SvelteMap.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const onForm = new Map<string, PreviewableMedia>();
	/**
	 * Takes off the form the device files no embed holds any more, however their embed went (its
	 * remove button, Delete, cut), so they are not uploaded.
	 */
	const dropRemovedFiles = (ops: { insert?: unknown }[]) => {
		if (!onForm.size) return;
		const present = embeddedFileUrls(ops);
		for (const [url, media] of onForm) {
			if (present.has(url)) continue;
			onForm.delete(url);
			onfileremoved?.(media);
		}
	};
	const reportRemoved = (ops: { insert?: unknown }[]) => {
		if (!onremoved) return;
		const removed = trackRemoved(ops);
		const key = removed.map((m) => m.url).join('\n');
		if (key === reportedRemoved) return;
		reportedRemoved = key;
		onremoved(removed);
	};
	/** Draws embeds Quill makes by itself: from saved JSON, and on undo or redo. */
	const hydrateEmbeds = () => {
		editor
			?.querySelectorAll<HTMLElement>('.ql-editor figure[data-kind][id]')
			.forEach((figure) => hydrateMedia(figure.id, onRemoveBlot));
	};
	const onTextChange = () => {
		hydrateEmbeds();
		if (quill) {
			const ops: { insert?: unknown }[] = quill.getContents().ops;
			dropRemovedFiles(ops);
			reportRemoved(ops);
		}
		onInput();
	};
	const onInput = () => {
		const text = editor?.textContent?.trim();

		if (onchange) {
			const html = text?.trim() ? getHtml() : '';
			const json = JSON.stringify(quill?.getContents());
			const changes = { html, json } as Content;
			onchange(changes);
		}
	};
	const forceInput = () => {
		const event = new Event('input', { bubbles: true });
		// const event = new KeyboardEvent('keydown', { key });
		getEditor()?.dispatchEvent(event);
	};
	const onKeyDown = (e: KeyboardEvent) => {
		if (Keys.isTab(e)) {
			e.stopPropagation();
			e.preventDefault();
			targetFrom(e).blur();
		}
	};

	const highLightBlock = (block: Element) => {
		if (
			block.classList.contains('lang-html') ||
			block.classList.contains('lang-xml') ||
			block.classList.contains('lang-rust') ||
			block.classList.contains('lang-apache')
		) {
			const _content = block.innerHTML.replace(/</g, '&lt;').replace(/>/g, '&gt;');
			block.innerHTML = _content;
		}
		if (block.classList.contains('lang-php')) {
			const _content = block.innerHTML.replace('<!--?php', '&lt;?php').replace('?-->', '?&gt;');
			block.innerHTML = _content;
		}
		if (block.classList.contains('lang-c') || block.classList.contains('lang-cpp')) {
			const _content = block.innerHTML.replace(/#include\s?<(.*)>/g, '&num;include&lt;$1&gt;');
			block.innerHTML = _content;
		}
		hljs.highlightBlock(block as HTMLElement);
	};
	function insertVideo() {
		captureMedia = {
			type: 'video',
			title: 'Insert video',
			multiple: !!multiple.video
		};
	}
	function insertCode() {
		captureMedia = {
			type: 'code',
			title: 'Insert code'
		};
	}
	function insertDocument() {
		captureMedia = {
			type: 'doc',
			title: 'Insert document',
			multiple: !!multiple.document
		};
	}
	function insertImage() {
		captureMedia = {
			type: 'image',
			title: 'Insert image',
			multiple: !!multiple.image
		};
	}
	const onRemove = () => {
		if (!deletingMedia) return;
		// Only take the embed out once the user confirms, so Cancel leaves it in place. Through
		// Quill, so it is one edit that undo brings back. Its uploaded files are then reported
		// through onremoved, by onTextChange, as for any other way an embed leaves.
		const blot = window.Quill.find(deletingMedia.node);
		if (quill && blot && !(blot instanceof window.Quill)) {
			quill.deleteText(quill.getIndex(blot), 1, window.Quill.sources.USER);
		} else {
			deletingMedia.node.remove();
		}
		deletingMedia = undefined;
	};
	const onRemoveBlot = (data: ClickData) => {
		deletingMedia = data;
	};
	/** Scrolls a new embed into view. Drawing it is onTextChange's job (hydrateEmbeds). */
	const inView = (id: string, isCode?: boolean) => {
		const el = document.getElementById(`${id}`);
		setTimeout(() => {
			el?.scrollIntoView(true);

			if (isCode) {
				prettifyBlock(el);
			}
		}, 500);
	};

	const onMedia = (data: Params) => {
		switch (captureMedia?.type) {
			case 'video':
				onVideo(data);
				break;
			case 'image':
				onImage(data);
				break;
			case 'code':
				onCode(data);
				break;
			case 'doc':
				onDocument(data);
				break;
		}
	};
	/**
	 * A media dialog's embed, with each file picked from the device taken onto the form through
	 * onfile: the form's item (its own `blob:` preview) replaces the dialog's, whose preview is
	 * then freed. The file leaves the form again when its embed leaves the editor.
	 */
	const adoptFiles = (data: Params): EmbedableMedia => {
		const {
			id,
			caption,
			media = [],
			files: picked = []
		} = data as EmbedableMedia & { files?: File[] };
		if (!onfile) return { id, caption, media };
		return {
			id,
			caption,
			media: media.map((m) => {
				const file = m.type === 'file' ? picked.find((f) => f.name === m.fileName) : undefined;
				const adopted = file && onfile(file, m.kind);
				if (!adopted) return m;
				URL.revokeObjectURL(m.url);
				onForm.set(adopted.url, adopted);
				return adopted;
			})
		};
	};
	/** Inserts an embed at the cursor and moves the cursor past it. */
	const insertBlot = (blot: string, data: Params) => {
		if (!quill) return;
		const range = quill.getSelection(true);
		quill.insertEmbed(range.index, blot, data, window.Quill.sources.USER);
		quill.setSelection(range.index + 10, window.Quill.sources.SILENT);
	};
	const onVideo = (data: Params) => {
		insertBlot('video', adoptFiles(data));
		inView(data.id);
		onExitMedia();
	};
	const onDocument = (data: Params) => {
		insertBlot('document', adoptFiles(data));
		inView(data.id);
		onExitMedia();
	};
	const onImage = (data: Params) => {
		insertBlot('image', adoptFiles(data));
		inView(data.id);
		onExitMedia();
	};
	/** The image embed open in the gallery, and the image it opened on. */
	let gallery = $state<{ media: PreviewableMedia[]; start: number; caption?: string }>();
	/**
	 * An image embed with several images shows them as a grid, with a "View all" overlay when
	 * there are more than fit. Clicking the overlay opens the gallery on the first image; clicking
	 * a tile opens it on that one. Listened for on the editor, so grids loaded back from saved
	 * HTML open too.
	 */
	const onEditorClick = (e: MouseEvent) => {
		const target = e.target instanceof Element ? e.target : null;
		const hit = target?.closest(
			'figure[data-kind="image"] > .box > .over, figure[data-kind="image"] > .box img'
		);
		const figure = hit?.closest<HTMLElement>('figure');
		if (!hit || !figure) return;
		e.preventDefault();
		const { media, caption } = readEmbed(figure);
		if (!media.length) return;
		const tiles = [...figure.querySelectorAll(':scope > .box img')];
		gallery = { media, caption, start: Math.max(0, tiles.indexOf(hit)) };
	};
	/** Whether the editor has the blot a pasted link would become. */
	const hasBlot = (blot: MediaBlot) => ({ video, image, document: doc })[blot];
	/**
	 * Pasting links to videos (YouTube, Vimeo, TikTok, Facebook, Instagram), images or
	 * documents embeds them, in place of any selected text, when the editor has that tool;
	 * other pasted links become clickable links. Several links can be pasted at once (see
	 * planPaste). A paste with anything but links is left to Quill.
	 */
	const onPaste = (e: ClipboardEvent) => {
		if (!quill) return;
		const parts = planPaste(e.clipboardData?.getData('text/plain') ?? '', {
			enabled: hasBlot,
			multiple: (blot) => !!multiple[blot]
		});
		if (!parts) return;
		const range = quill.getSelection(true);
		// Inside a code block a link is code, not media.
		if (quill.getFormat(range)['code-block']) return;

		e.preventDefault();
		e.stopPropagation();
		const { USER, SILENT } = window.Quill.sources;
		quill.deleteText(range.index, range.length, USER);
		let index = range.index;
		let lastEmbed: string | undefined;
		let afterLink = false;
		// The helpers below see quill as set: TypeScript does not carry the check into them.
		const editorQuill = quill;
		const breakLine = () => {
			editorQuill.insertText(index, '\n', { link: false }, USER);
			index += 1;
			// Text moved to the new line does not start with the space that parted it from the paste.
			const spaces = /^[ \t]+/.exec(editorQuill.getText(index, 8))?.[0].length ?? 0;
			if (spaces) editorQuill.deleteText(index, spaces, USER);
		};
		/** Breaks the line at index, unless index already starts one. */
		const startLine = () => {
			if (editorQuill.getLine(index)[1] > 0) breakLine();
		};
		/** Whether text follows index in its line. */
		const textFollows = () => {
			const [line, offset] = editorQuill.getLine(index);
			return !!line && line.length() - 1 - offset > 0;
		};
		for (const [at, part] of parts.entries()) {
			if ('link' in part) {
				if (part.ownLine) startLine();
				quill.insertText(index, part.link, { link: part.link }, USER);
				index += part.link.length;
				afterLink = true;
				// A link on its own line ends it, unless it is the last thing in the line anyway.
				if (part.ownLine && (at < parts.length - 1 || textFollows())) {
					breakLine();
					afterLink = false;
				}
				continue;
			}
			// An embed takes a line of its own. Break the line first if the paste went into the
			// middle of one: Quill would add the break itself, but then index would not count it.
			startLine();
			const data: EmbedableMedia = { id: uid(), media: part.media };
			quill.insertEmbed(index, part.blot, data, USER);
			index += 1;
			lastEmbed = data.id;
			afterLink = false;
		}
		// Links after the last embed start a new line: end it, so the rest of the line the paste
		// went into does not run on from them. Links alone stay in the line, as typed text would.
		if (lastEmbed && afterLink && textFollows()) breakLine();
		quill.setSelection(index, SILENT);
		// Text typed at a link's end would join the link: what is typed next is not a link.
		if (afterLink) quill.format('link', false, SILENT);
		if (lastEmbed) inView(lastEmbed);
	};
	const onCode = (data: Params) => {
		const { body, language, id } = data;

		const node = document.getElementById(`${id}`);

		if (node) {
			const code = node.getElementsByTagName('code')[0];
			if (!code) {
				return onExitMedia();
			}
			node.dataset.language = language;
			code.setAttribute('class', `lang-${language}`);
			code.innerHTML = body;
			inView(data.id, true);
			return onExitMedia();
		}

		insertBlot('code-block', data);
		inView(data.id, true);
		onExitMedia();
	};

	const prettifyBlock = (el: HTMLElement | null) => {
		el?.querySelectorAll('pre code').forEach(highLightBlock);
	};

	const onExitMedia = async () => {
		captureMedia = undefined;
		await tick();
		forceInput();
	};

	export const getEditor = function () {
		return editor?.querySelector('.ql-editor');
	};

	export const getHtml = function () {
		const board = getEditor();
		if (board) {
			const _editor = board.cloneNode(true) as HTMLElement;
			const closeBlotButtons = _editor.querySelectorAll('.closeBlotButton');
			if (closeBlotButtons) {
				closeBlotButtons.forEach((node: Element) => node.remove());
			}
			const removeBlots = _editor.querySelectorAll('.removeBlot');
			if (removeBlots) {
				removeBlots.forEach((node: Element) => node.remove());
			}
			// Quill's cursor placeholder: an invisible span it adds when a format is picked with
			// nothing selected, wrapped in that format's tags (e.g. <strong>). Drop it, and any
			// tags left empty around it, up to the paragraph.
			_editor.querySelectorAll('.ql-cursor').forEach((cursor: Element) => {
				let node: Element | null = cursor;
				while (node && node.parentElement && node.parentElement !== _editor) {
					const parent: Element = node.parentElement;
					node.remove();
					if (parent.childNodes.length || parent.matches('p, li, pre, blockquote, h1, h2, h3')) {
						node = null;
					} else {
						node = parent;
					}
				}
				node?.remove();
			});
			return _editor.innerHTML.replace(/<p><\/p>/g, '').replace(/<p><br><\/p>/g, '');
		}
	};

	$effect(() => {
		if (quill && toolbar) {
			const tbar = quill.getModule('toolbar') as Toolbar;
			if (video) {
				tbar.addHandler('video', onvideo);
			}
			if (image) {
				tbar.addHandler('image', onimage);
			}
			if (code) {
				tbar.addHandler('code-block', oncode);
			}
			if (document) {
				tbar.addHandler('document', ondocument);
			}
		}
	});

	let ops = $derived.by(() => {
		if (content.json) {
			try {
				let clean = content.json.replace(/\\/g, '').replace(/'/g, '');
				// let clean = content.json;//.replace(/\\/g, '').replace(/'/g, '');
				const len = clean.length;
				// clean = clean.substring(1, len - 1);
				const toJSON = JSON.parse(clean);
				console.log({ len, clean, toJSON });
				return toJSON.ops;
			} catch (e) {
				console.log(e);
			}
		}
	});

	onMount(async () => {
		const { default: Quill, Delta: DeltaModule } = await import('quill');
		// quill-delta is CommonJS: under NodeNext its default export is typed as the module, but at runtime it is the class.
		type DeltaInstance = ReturnType<InstanceType<typeof Quill>['getContents']>;
		const Delta = DeltaModule as unknown as new () => DeltaInstance;
		if (video) {
			await import('$lib/utils/quill/Video.js');
		}
		if (image) {
			await import('$lib/utils/quill/Image.js');
		}
		if (code) {
			await import('$lib/utils/quill/CodeBlock.js');
		}
		if (doc) {
			await import('$lib/utils/quill/Document.js');
		}
		window.Quill = Quill;

		quill = new Quill(editor!, {
			placeholder: placeholder,
			modules: {
				toolbar: toolbar,
				syntax: false,
				clipboard: {
					matchers: [
						[
							Node.ELEMENT_NODE,
							function (_node: Node, delta: DeltaInstance) {
								return delta.compose(
									new Delta().retain(delta.length(), {
										color: false,
										background: false,
										bold: false,
										strike: false,
										underline: false
									})
								);
							}
						]
					]
				}
			},
			theme: 'snow'
			// scrollingContainer: scroller
		});

		const editable = editor!.querySelector('.ql-editor');
		// Quill builds the editing area itself: name it after the field's label.
		if (editable && labelledby) {
			editable.setAttribute('role', 'textbox');
			editable.setAttribute('aria-multiline', 'true');
			editable.setAttribute('aria-labelledby', labelledby);
			editingArea = editable;
		}

		if (toolbar) namePickers(toolbar);

		if (ops) {
			quill.setContents(ops, window.Quill.sources.SILENT);
		} else if (editable && content.html) {
			editable.innerHTML = content.html;
		}
		// Loading sends no text-change to draw the embeds or report their files: do it here.
		hydrateEmbeds();
		if (quill) reportRemoved(quill.getContents().ops);

		setTimeout(() => {
			prettifyBlock(editor!);
		}, 2000);
		onready?.(editor!);
		if (editor) {
			editor.querySelector('.ql-editor.ql-blank')?.setAttribute('data-placeholder', placeholder);
			// Report changes on Quill's text-change: it fires once Quill's contents match the page, for
			// typing, toolbar formatting, pasting and embeds alike. DOM input/keyup events come before
			// Quill catches up, so contents read then lag one edit behind.
			quill.on('text-change', onTextChange);
			// forceInput() still dispatches 'input' after a media dialog closes.
			editor.querySelector('.ql-editor')?.addEventListener('input', onInput, false);
			// Quill reads pastes on its .ql-editor: catching them first here, on the way down,
			// lets a pasted media link become an embed before Quill inserts it as text.
			editor.addEventListener('paste', onPaste, true);
			editor.addEventListener('click', onEditorClick);
		}
	});
</script>

<section class={['textarea rounded-box w-full p-0', hasError ? 'textarea-error' : fieldBorder]}>
	{#if !toolBarEl}
		<ToolBar {video} {image} document={doc} {code} {link} {quote} bind:toolbar />
	{/if}
	<!-- Quill's own .ql-editor inside is the textbox; this wrapper only groups it. Keys typed
		 there bubble up to onkeydown, so the wrapper needs no tab stop of its own. -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		role="group"
		aria-labelledby={labelledby}
		class="richEditor bg-base-100 rounded-b-box border-t-0 w-full text-left"
		data-placeholder={placeholder}
		{@attach form({ name, validations, html: true, validateEvent: 'keyup', label })}
		bind:this={editor}
		onkeydown={onKeyDown}
	></div>
</section>

<FileDialog
	title={captureMedia?.title}
	kind={captureMedia?.type}
	multiple={captureMedia?.multiple}
	onclose={onExitMedia}
	show={!!captureMedia}
	onsubmit={onMedia}
/>
<ImageGallery
	show={!!gallery}
	media={gallery?.media ?? []}
	start={gallery?.start}
	caption={gallery?.caption}
	onclose={() => (gallery = undefined)}
/>
<Prompt
	show={!!deletingMedia}
	title="Remove asset"
	onyes={onRemove}
	onno={() => (deletingMedia = undefined)}
	yesLabel="Remove"
	noLabel="Cancel"
>
	Are you sure you want to remove asset?
</Prompt>
