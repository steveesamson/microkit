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
	import { SvelteSet } from 'svelte/reactivity';
	import type Toolbar from 'quill/modules/toolbar.js';
	import hljs from 'highlight.js';
	import ToolBar from './editor-tool-bar.svelte';
	import Keys from '$lib/utils/keys.js';
	import type { Params } from '@steveesamson/microform';
	import type { FormAction, Validator } from '$lib/types.js';
	import { targetFrom } from '$lib/utils/events.js';
	// import type { MediaDialog } from '$lib/common/file-dialog.svelte';
	import FileDialog, { type MediaDialog } from '$lib/common/file-dialog.svelte';
	import type { ClickData, EmbedableMedia, PreviewableMedia } from '$lib/types.js';
	import { hydrateMedia } from '$lib/utils/media.svelte.js';
	import Prompt from '$lib/common/prompt.svelte';
	import ImageGallery from '$lib/common/image-gallery.svelte';
	import { readEmbed } from '$lib/utils/quill/embed-data.js';
	import { planPaste, type MediaBlot } from '$lib/utils/media-url.js';
	import _uid from '$lib/utils/uid.js';

	type Props = {
		/** Id of the field's label, which names the editing area. */
		labelledby?: string;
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
		onmedia?: (data: PreviewableMedia[]) => void;
		onready?: (editor: Element) => void;
		onchange?: (a: Content) => void;
		onvideo?: () => void;
		onimage?: () => void;
		oncode?: () => void;
		ondocument?: () => void;
	};

	let {
		labelledby,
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
		onmedia,
		onready,
		oncode = insertCode,
		onimage = insertImage,
		onvideo = insertVideo,
		ondocument = insertDocument
	}: Props = $props();

	const pendingDeletion = new SvelteSet<string>();
	let toolbar = $derived<HTMLElement | undefined>(toolBarEl);
	let quill = $state<QuillType>(),
		editor = $state<HTMLElement>();

	let deletingMedia = $state<ClickData>();
	let captureMedia = $state<MediaDialog>();
	let previewables: PreviewableMedia[] = [];
	const updateMedia = (data: PreviewableMedia) => {
		previewables.push(data);
		onmedia?.(previewables);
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
		// Uploaded files that already live on the server get queued for deletion;
		// links and local (blob:) previews have nothing to delete remotely.
		deletingMedia.media
			.filter((m) => m.type === 'file' && !m.url.startsWith('blob:'))
			.forEach((m) => pendingDeletion.add(m.url));
		// Only take the embed out once the user confirms, so Cancel leaves it in place.
		deletingMedia.node.remove();
		deletingMedia = undefined;
	};
	const onRemoveBlot = (data: ClickData) => {
		deletingMedia = data;
	};
	const inView = (id: string, isCode?: boolean) => {
		hydrateMedia(id, onRemoveBlot);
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
	/** Reports every uploaded file in an embed through onmedia. */
	/** Inserts an embed at the cursor and moves the cursor past it. */
	const insertBlot = (blot: string, data: Params) => {
		if (!quill) return;
		const range = quill.getSelection(true);
		quill.insertEmbed(range.index, blot, data, window.Quill.sources.USER);
		quill.setSelection(range.index + 10, window.Quill.sources.SILENT);
	};
	const trackFiles = ({ media = [] }: EmbedableMedia) => {
		media.filter((m) => m.type === 'file').forEach(updateMedia);
	};
	const onVideo = (data: Params) => {
		trackFiles(data as EmbedableMedia);
		insertBlot('video', data);
		inView(data.id);
		onExitMedia();
	};
	const onDocument = (data: Params) => {
		trackFiles(data as EmbedableMedia);
		insertBlot('document', data);
		inView(data.id);
		onExitMedia();
	};
	const onImage = (data: Params) => {
		trackFiles(data as EmbedableMedia);
		insertBlot('image', data);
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
		const embedded: string[] = [];
		let afterLink = false;
		for (const part of parts) {
			if ('link' in part) {
				// Links in a row keep what was pasted between them; an embed already breaks the line.
				// Text typed at a link's end joins the link, so the separator turns the link off.
				if (afterLink && part.before) {
					quill.insertText(index, part.before, { link: false }, USER);
					index += part.before.length;
				}
				quill.insertText(index, part.link, { link: part.link }, USER);
				index += part.link.length;
				afterLink = true;
				continue;
			}
			// An embed takes a line of its own. Break the line first if the paste went into the
			// middle of one: Quill would add the break itself, but then index would not count it.
			if (quill.getLine(index)[1] > 0) {
				quill.insertText(index, '\n', USER);
				index += 1;
			}
			const data: EmbedableMedia = { id: _uid(), media: part.media };
			quill.insertEmbed(index, part.blot, data, USER);
			index += 1;
			embedded.push(data.id);
			afterLink = false;
		}
		// Links after the last embed start a new line: end it, so the rest of the line the paste
		// went into does not run on from them. Links alone stay in the line, as typed text would.
		if (embedded.length && afterLink) {
			quill.insertText(index, '\n', USER);
			index += 1;
		}
		quill.setSelection(index, SILENT);
		// inView draws an embed and scrolls to it: only the last one needs scrolling to.
		const last = embedded.pop();
		embedded.forEach((id) => hydrateMedia(id, onRemoveBlot));
		if (last) inView(last);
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
		}

		if (ops) {
			quill.setContents(ops, window.Quill.sources.SILENT);
		} else if (editable && content.html) {
			editable.innerHTML = content.html;
		}

		setTimeout(() => {
			prettifyBlock(editor!);
		}, 2000);
		onready?.(editor!);
		if (editor) {
			editor.querySelector('.ql-editor.ql-blank')?.setAttribute('data-placeholder', placeholder);
			// Report changes on Quill's text-change: it fires once Quill's contents match the page, for
			// typing, toolbar formatting, pasting and embeds alike. DOM input/keyup events come before
			// Quill catches up, so contents read then lag one edit behind.
			quill.on('text-change', onInput);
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
		use:form={{ name, validations, html: true, validateEvent: 'keyup', label }}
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
