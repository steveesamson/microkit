// microkit(): microform() with the form's fields and buttons wired to it. The default export,
// imported as `ukit` in the docs. Every field (Input, Select, Textarea, RichText, RichEditor,
// ReadOnly) and FormButtons come only from it.
export { microkit } from './kit/microkit.js';
export { microkit as default } from './kit/microkit.js';
export type { Microkit, MicrokitProps, KitFormProps, KitFormButtonsProps } from './kit/types.js';

// Media forms: self-contained, each runs its own form and emits { id, caption, media, files }.
export { default as ImageForm } from './form/rich-editor/image-form.svelte';
export { default as VideoForm } from './form/rich-editor/video-form.svelte';
export { default as DocumentForm } from './form/rich-editor/document-form.svelte';

// Dialogs.
export { default as Dialog } from './common/dialog.svelte';
export { default as Prompt } from './common/prompt.svelte';
export { default as ImageGallery } from './common/image-gallery.svelte';

// Scrolling: ScrollableWrapper fills its parent, Scrollable is the area in it that scrolls.
export { default as Scrollable } from './common/scrollable.svelte';
export { default as ScrollableWrapper } from './common/scrollable-wrapper.svelte';

// Toast: shows the message or error of an event, such as one of svesta's.
export { default as Toast } from './common/toast.svelte';

// Saving a form with RichEditors: submitter runs the app's upload, save and remove stages in order.
export { submitter } from './utils/submitter.js';
export type {
	SubmitUpload,
	SubmitSave,
	SubmitRemove,
	Submitting,
	Uploading,
	Saving
} from './utils/submitter.js';

// Shared types. Core's types come from '@steveesamson/microform'.
export type {
	ElementType,
	HexColor,
	FieldTypes,
	FileTypes,
	IconComponent,
	IconType,
	Checkable,
	EmbedVideoType,
	FormMedia,
	Media,
	ClickData,
	EmbedableMedia,
	EmbedableCode,
	TextInputType,
	ChoiceItem,
	ToastEvent
} from './types.js';

// Icons are a subpath export: import Envelope from '@steveesamson/microkit/icons/envelope.svelte'.
