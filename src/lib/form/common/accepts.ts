/**
 * Whether a file matches an input's `accept` (".pdf", "image/*", "image/png", "*"). Dropped files
 * skip the picker's filter, so drop areas check them with this.
 */
export const accepts = (file: File, accept?: string | null) => {
	if (!accept) return true;
	const type = file.type.toLowerCase();
	const fileName = file.name.toLowerCase();
	return accept
		.split(',')
		.map((entry) => entry.trim().toLowerCase())
		.filter(Boolean)
		.some((entry) => {
			if (entry === '*' || entry === '*/*') return true;
			if (entry.startsWith('.')) return fileName.endsWith(entry);
			if (entry.endsWith('/*')) return type.startsWith(entry.slice(0, -1));
			return type === entry;
		});
};

const extensions: Record<string, string[]> = {
	image: ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg', 'avif', 'heic', 'tif', 'tiff', 'ico'],
	video: ['mp4', 'webm', 'mov', 'avi', 'wmv', 'mkv', 'm4v', 'ogv'],
	document: [
		'pdf',
		'doc',
		'docx',
		'xls',
		'xlsx',
		'ppt',
		'pptx',
		'odt',
		'ods',
		'odp',
		'txt',
		'rtf',
		'csv',
		'md',
		'conf',
		'properties'
	]
};

/** The kind of one `accept` entry: "image", "video", "document", or undefined when unknown. */
const kindOf = (entry: string) => {
	if (entry.startsWith('.')) {
		const ext = entry.slice(1);
		return Object.keys(extensions).find((kind) => extensions[kind].includes(ext));
	}
	if (entry.startsWith('image/')) return 'image';
	if (entry.startsWith('video/')) return 'video';
	if (
		entry.startsWith('text/') ||
		entry === 'application/pdf' ||
		entry.startsWith('application/vnd.')
	)
		return 'document';
};

/**
 * What an `accept` asks for, as a noun: "image", "video" or "document" when every entry is that
 * kind, otherwise "file".
 */
export const acceptedNoun = (accept?: string | null) => {
	const entries = (accept ?? '')
		.split(',')
		.map((entry) => entry.trim().toLowerCase())
		.filter(Boolean);
	const kinds = new Set(entries.map(kindOf));
	const [kind] = kinds;
	return entries.length && kinds.size === 1 && kind ? kind : 'file';
};

/** A drop area's text, naming the kind and how many: "Drop images here…", "Drop a video here…". */
export const dropCaption = (noun: string, multiple: boolean) =>
	multiple
		? `Drop ${noun}s here, or click to choose`
		: `Drop ${/^[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun} here, or click to choose`;

/** What `accept` allows, for showing: ".pdf, .doc, .docx". Nothing when it allows anything. */
export const acceptedList = (accept?: string | null) => {
	const entries = (accept ?? '')
		.split(',')
		.map((entry) => entry.trim())
		.filter((entry) => entry && entry !== '*' && entry !== '*/*');
	return entries.length ? entries.join(', ') : undefined;
};

/** MIME types browsers give files with these extensions. */
const mimeTypes: Record<string, string[]> = {
	png: ['image/png'],
	jpg: ['image/jpeg'],
	jpeg: ['image/jpeg'],
	gif: ['image/gif'],
	bmp: ['image/bmp'],
	webp: ['image/webp'],
	svg: ['image/svg+xml'],
	avif: ['image/avif'],
	heic: ['image/heic'],
	tif: ['image/tiff'],
	tiff: ['image/tiff'],
	ico: ['image/x-icon', 'image/vnd.microsoft.icon'],
	mp4: ['video/mp4'],
	m4v: ['video/x-m4v', 'video/mp4'],
	webm: ['video/webm'],
	mov: ['video/quicktime'],
	avi: ['video/x-msvideo', 'video/avi'],
	wmv: ['video/x-ms-wmv'],
	mkv: ['video/x-matroska'],
	ogv: ['video/ogg'],
	pdf: ['application/pdf'],
	doc: ['application/msword'],
	docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
	xls: ['application/vnd.ms-excel'],
	xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
	ppt: ['application/vnd.ms-powerpoint'],
	pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
	odt: ['application/vnd.oasis.opendocument.text'],
	ods: ['application/vnd.oasis.opendocument.spreadsheet'],
	odp: ['application/vnd.oasis.opendocument.presentation'],
	txt: ['text/plain'],
	csv: ['text/csv'],
	md: ['text/markdown'],
	rtf: ['application/rtf', 'text/rtf']
};

/**
 * Whether a file of this MIME type would be accepted: true or false, or undefined when the file
 * has no type, so it can't be told. While a file is dragged, browsers give only its type, not its
 * name. An extension with no known type (".conf") matches no typed file: browsers leave those
 * files untyped.
 */
export const acceptsType = (type: string, accept?: string | null): boolean | undefined => {
	if (!accept) return true;
	type = type.toLowerCase();
	for (const raw of accept.split(',')) {
		const entry = raw.trim().toLowerCase();
		if (!entry) continue;
		if (entry === '*' || entry === '*/*') return true;
		if (entry.startsWith('.')) {
			if (type && mimeTypes[entry.slice(1)]?.includes(type)) return true;
		} else if (entry.endsWith('/*')) {
			if (type.startsWith(entry.slice(0, -1))) return true;
		} else if (type === entry) return true;
	}
	return type ? false : undefined;
};
