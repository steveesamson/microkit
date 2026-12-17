import type { ClickData, EmbedableMedia } from '$lib/types.js';
import { readEmbed } from './quill/embed-data.js';
import { attachCloseButton } from './quill/closeButton.js';
import basename from './basename.js';
import { extensionOf } from '@steveesamson/microform';
import { icon } from './quill/FileIcon.js';

export const DefaultPoster = '/assets/totstream_poster.png';

export type LazyImage = {
	src?: string;
	alt: string;
	onloaded?: () => void;
	retainOnError?: boolean;
};
// export const lazyimage = (node: HTMLElement, attrs: LazyImage) => {

// 	let oldInner = '';
// 	let im: HTMLImageElement;
// 	const imageViewer = useEvents('imageViewer');
// 	const imageFailed = () => {
// 		const { retainOnError = false } = attrs;
// 		if (retainOnError) {
// 			node.innerHTML = oldInner;
// 		} else {
// 			node.parentNode?.removeChild(node);
// 		}
// 	};
// 	const imageClicked = (e) => {
// 		e.preventDefault();
// 		e.stopPropagation();
// 		imageViewer.value = { ...attrs };
// 	};
// 	const imageLoaded = (e) => {
// 		node.innerHTML = ``;
// 		node.appendChild(im);
// 		if (attrs.onloaded) {
// 			attrs.onloaded();
// 		}
// 		im.style.pointerEvents = 'auto';
// 		im.style.cursor = 'pointer';
// 		im.style.objectFit = 'contain';
// 		aspectRatio(im, node);
// 		im.addEventListener('click', imageClicked, false);
// 	};

// 	const loadSource = () => {
// 		if (!attrs) return;
// 		const { src, alt = '' } = attrs;

// 		if (!src) return;
// 		im = new Image();
// 		oldInner = node.innerHTML;
// 		im.addEventListener('load', imageLoaded, false);
// 		im.addEventListener('error', imageFailed, false);
// 		im.src = src.trim();
// 		im.alt = alt;
// 	};

// 	// loadSource();

// 	$effect(() => {
// 		loadSource();
// 		return () => {
// 			if (!im) return;
// 			im.removeEventListener('load', imageLoaded, false);
// 			im.removeEventListener('error', imageFailed, false);
// 		};
// 	});
// };

// Call the function with your image endpoint URL

export type TVideoDetail = {
	vid: string | undefined;
	type: string | undefined;
	allow?: string;
};

/** Parses a link as an http(s) URL; one without a scheme is read as https. */
export const parseLink = (link: string): URL | undefined => {
	const trimmed = link.trim();
	if (!trimmed || /\s/.test(trimmed)) return;
	try {
		// Parsed to be read once, never kept as state: no need for a reactive SvelteURL.
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
		return ['http:', 'https:'].includes(url.protocol) ? url : undefined;
	} catch {
		return;
	}
};

const YOUTUBE_ALLOW = 'clipboard-write; encrypted-media; gyroscope; picture-in-picture';
const VIMEO_ALLOW = 'fullscreen; picture-in-picture;';
const FACEBOOK_ALLOW = 'clipboard-write; encrypted-media; picture-in-picture; web-share';
const INSTAGRAM_ALLOW = 'clipboard-write; encrypted-media; picture-in-picture';

/** A Facebook link that points at a video: a watch page, a page's video, a reel or a shared video. */
const isFacebookVideo = (url: URL, parts: string[]) =>
	(parts[0] === 'watch' && !!url.searchParams.get('v')) ||
	parts.includes('videos') ||
	(parts[0] === 'reel' && !!parts[1]) ||
	(parts[0] === 'share' && ['v', 'r'].includes(parts[1] ?? '') && !!parts[2]);

/**
 * Works out which provider a video link is from and the id its embed needs:
 * YouTube (yt), Vimeo (vm), TikTok (tt), Facebook (fb) and Instagram (ig).
 * Facebook embeds take the whole link, so its `vid` is the link itself.
 */
export const getVideoId = (link: string): TVideoDetail => {
	const none: TVideoDetail = { vid: undefined, type: undefined, allow: '' };
	const url = parseLink(link);
	if (!url) return none;

	const host = url.hostname.toLowerCase().replace(/^(www|m|web|mobile)\./, '');
	const parts = url.pathname.split('/').filter(Boolean);
	const found = (type: string, vid: string | null | undefined, allow = ''): TVideoDetail =>
		vid ? { vid, type, allow } : none;

	switch (host) {
		case 'youtube.com':
			if (parts[0] === 'watch') return found('yt', url.searchParams.get('v'), YOUTUBE_ALLOW);
			if (['shorts', 'embed', 'live', 'v'].includes(parts[0] ?? '')) {
				return found('yt', parts[1], YOUTUBE_ALLOW);
			}
			return none;
		case 'youtu.be':
			return found('yt', parts[0], YOUTUBE_ALLOW);
		case 'vimeo.com':
			// vimeo.com/123, vimeo.com/channels/staffpicks/123
			return found(
				'vm',
				parts.find((part) => /^\d+$/.test(part)),
				VIMEO_ALLOW
			);
		case 'player.vimeo.com':
			return parts[0] === 'video' ? found('vm', parts[1], VIMEO_ALLOW) : none;
		case 'tiktok.com': {
			// tiktok.com/@someone/video/123
			const at = parts.indexOf('video');
			return at < 0 ? none : found('tt', parts[at + 1]);
		}
		case 'facebook.com':
			return isFacebookVideo(url, parts)
				? found('fb', `${url.origin}${url.pathname}${url.search}`, FACEBOOK_ALLOW)
				: none;
		case 'fb.watch':
			return parts[0] ? found('fb', `${url.origin}${url.pathname}`, FACEBOOK_ALLOW) : none;
		case 'instagram.com': {
			// instagram.com/p/CODE, /reel/CODE, /reels/CODE, /tv/CODE, also behind a user name.
			const at = parts.findIndex((part) => ['p', 'reel', 'reels', 'tv'].includes(part));
			return at < 0 ? none : found('ig', parts[at + 1], INSTAGRAM_ALLOW);
		}
	}
	return none;
};

export const getVideoURL = ({ type, vid }: TVideoDetail): string | undefined => {
	if (!vid) return;
	switch (type) {
		case 'yt':
			return `https://www.youtube.com/embed/${vid}?enablejsapi=1&rel=0&showinfo=0`;
		case 'vm':
			return `https://player.vimeo.com/video/${vid}?api=1&autoplay=0&loop=1&title=0&byline=0&portrait=0`;
		case 'tt':
			return `https://www.tiktok.com/embed/v2/${vid}?lang=en-GB`;
		case 'fb':
			return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(vid)}&show_text=false`;
		case 'ig':
			return `https://www.instagram.com/p/${vid}/embed/`;
	}
};

export const gravatar = (avatar: string) => `https://www.gravatar.com/avatar/${avatar}?d=404`;

export const getPoster = async ({ type, vid }: TVideoDetail): Promise<string | undefined> => {
	switch (type) {
		case 'yt':
			return `https://img.youtube.com/vi/${vid}/mqdefault.jpg`;
		case 'vm':
			try {
				const result = await fetch(`http://vimeo.com/api/v2/video/${vid}.json`);
				const data = await result.json();
				const [only] = data;
				// console.log(only);
				return only.thumbnail_small;
			} catch {
				return 'no_thumbnail';
			}
	}
};

// export const loadVideo = async (mediaData: { source: string[]; }, player: HTMLVideoElement) => {
// 	const mediaStore = useStore('media');
// 	if (!mediaData.source) {
// 		return false;
// 	}
// 	const { source: [url] } = mediaData;
// 	const [_, media, visibility, bucket, name] = url.split(/\//);

// 	if (!visibility || !bucket || !name) {
// 		console.log("Error: no proper params")
// 		return false;
// 	}

// 	const { error, data: token } = await mediaStore.post('/resource', { visibility, key: `${bucket}/${name}` });
// 	if (error) {
// 		return false;
// 	}
// 	if (token) {
// 		player.src = `/media/video/${token}`;
// 		player.addEventListener("contextmenu", (e) => {
// 			e.preventDefault(); // Prevents the default right-click context menu from appearing
// 		});
// 		return true;
// 	}

// 	return false;
// }

export const getSource = async (
	file: File
): Promise<{ src?: string; fileType?: string; error?: string }> => {
	return new Promise((resolve) => {
		const [type, fileType] = file.type.split('/');
		if (['image', 'video'].includes(type)) {
			resolve({ src: URL.createObjectURL(file) });
		} else {
			resolve({ src: URL.createObjectURL(file), fileType });
		}
	});
};
export const aspectRatio = (img: HTMLImageElement, container?: HTMLElement) => {
	const width = img.width;
	const height = img.height;
	const ratio = width / height;
	img.style.aspectRatio = `${ratio}`;
	if (container) {
		container.style.aspectRatio = `${ratio}`;
	}
	// return ratio;
	// if (ratio === 1) {
	// 	return 'square';
	// } else if (ratio > 1) {
	// 	return 'portrait';
	// } else {
	// 	return 'landscape';
	// }
};

export const sizeFitImage = (img: HTMLImageElement, maxWidth: number, maxHeight: number) => {
	const ratio = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
	img.style.width = img.naturalWidth * ratio + 'px';
	img.style.height = img.naturalHeight * ratio + 'px';
};

/** Whether a link is a video from a provider the editor can embed. */
export const videoIsSupported = (link: string) => {
	const { vid, type } = getVideoId(link);
	return !!vid && !!type;
};

export const updateAccessibility = (imgUrl: string, container: HTMLElement) => {
	container.style.backgroundImage = `url('${imgUrl}')`;
	// Ensure the background is visible (e.g., set to 'cover') if necessary
	container.style.backgroundSize = 'cover';
	container.style.backgroundPosition = 'center center';

	const img = new Image();
	img.crossOrigin = 'Anonymous';
	img.src = imgUrl;

	img.onload = () => {
		const canvas = document.createElement('canvas');
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		// Analyze a 1x1 version of the image for average brightness
		ctx.drawImage(img, 0, 0, 1, 1);
		const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;

		// WCAG Luminance formula
		const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
		const stats = container.querySelector('.stats') as HTMLElement;

		if (lum > 0.5) {
			// Light image: Use black text on a light-tinted overlay
			container.style.color = 'var(--gray-9)';
			container.style.textShadow = '1px 1px 1px var(--gray-1)';
			stats.style.backgroundColor = 'rgba(255, 255, 255, 0.35)';
		} else {
			// Dark image: Use white text on a dark-tinted overlay
			container.style.color = 'var(--gray-3)';
			container.style.textShadow = '1px 1px 1px var(--gray-10)';
			stats.style.backgroundColor = 'rgba(0, 0, 0, 0.35)';
		}
	};
};

// export const uploadMedia = async (files: File[], media?: FormMedia): Promise<{ source?: any[]; error?: string; }> => {
// 	if (!media) {
// 		return { error: 'There was no media information.' };
// 	}
// 	const { storeName, ...rest } = media;
// 	const store = useStore(storeName);

// 	const promises = [];
// 	for (let file of files) {
// 		const data = new FormData();
// 		data.append(`file`, file);
// 		data.append(`mediaType`, 'image');
// 		for (let [key, value] of Object.entries(rest)) {
// 			data.append(key, value);
// 		}
// 		promises.push(store.upload(data));
// 	}
// 	const error = { error: 'Error while uploading images. Retry please.' };
// 	try {
// 		const uploadResult = await Promise.all(promises);
// 		const valids = uploadResult.filter((n) => !!n);
// 		if (valids.length > 0) {
// 			const source = valids.map(({ data }) => data);
// 			return { source }
// 		} else {
// 			return error;
// 		}
// 	} catch (err) {
// 		console.log(err);
// 		return error;
// 	}
// }
export const previewMedia = async (files: File[]) => {
	const source: string[] = [];
	const nameKeys: Record<string, string> = {};
	for (const file of files) {
		const name = file.name;
		const { src, fileType } = await getSource(file);
		if (src) {
			if (fileType) {
				source.push(`${src}||${name}`);
			} else {
				source.push(src);
			}
			nameKeys[name] = src;
		}
	}
	return { source, nameKeys };
};

export const removeNode = (node: HTMLElement) => {
	node.parentElement?.removeChild(node);
};

/** Adds an embed's caption, if it has one, under its media. */
const appendCaption = (node: HTMLElement, caption?: string) => {
	if (!caption) return;
	const figcap = document.createElement('figcaption');
	figcap.textContent = caption;
	node.appendChild(figcap);
};

const hydrateImage = (node: HTMLElement, data: EmbedableMedia, onclick: (d: ClickData) => void) => {
	const { media, caption } = data;
	const source = media.map((m) => m.url);
	if (!source.length) {
		return removeNode(node);
	}
	if (source.length > 1) {
		const len = Math.min(4, source.length);
		const grid = document.createElement('div');
		grid.classList.add('box');
		node.appendChild(grid);
		for (let i = 0; i < len; ++i) {
			const imag = document.createElement('img');
			imag.setAttribute('src', source[i]);
			grid.appendChild(imag);
		}
		if (source.length > 4) {
			// The editor opens the gallery when this is clicked (see onEditorClick in editor.svelte).
			const over = document.createElement('button');
			over.setAttribute('type', 'button');
			over.classList.add('over');
			over.innerHTML = `<strong>View all ${source.length} images.</strong>`;
			grid.appendChild(over);
		}
	} else {
		const imag = document.createElement('img');
		imag.setAttribute('src', source[0]);
		node.appendChild(imag);
	}
	attachCloseButton({ node, media }, onclick);

	appendCaption(node, caption);
};
const hydrateVideo = (node: HTMLElement, data: EmbedableMedia, onclick: (d: ClickData) => void) => {
	const { media, caption } = data;
	const [video] = media;

	if (!video) {
		return removeNode(node);
	}
	if (video.type === 'file') {
		const videoEl = document.createElement('video');
		videoEl.setAttribute('controls', 'true');
		videoEl.setAttribute('controlsList', 'nodownload');
		videoEl.setAttribute('poster', DefaultPoster);
		// <video
		//   bind:this={videoFrame}
		//   controls
		//   controlsList="nodownload"
		//   poster={TotStreamPoster}
		//   src={data.source[0]}
		// >
		// </video>
		videoEl.setAttribute('src', video.url);
		node.appendChild(videoEl);
	} else if (video.type === 'url') {
		const { vid, type: _type, allow } = getVideoId(video.url);

		const src = getVideoURL({ vid, type: _type });
		if (!src) {
			return removeNode(node);
		}
		const iframe = document.createElement('iframe');
		// TikTok and Instagram play upright: the stylesheet sizes their frames by this.
		iframe.dataset.provider = _type;
		iframe.setAttribute('frameborder', '0');
		iframe.setAttribute('loading', 'lazy');
		iframe.setAttribute('allowfullscreen', 'true');

		iframe.setAttribute('allow', allow!);
		iframe.setAttribute('src', src);
		node.appendChild(iframe);
	}
	attachCloseButton({ node, media }, onclick);

	appendCaption(node, caption);
};
const hydrateDocument = (
	node: HTMLElement,
	data: EmbedableMedia,
	onclick: (d: ClickData) => void
) => {
	const { media, caption } = data;

	if (!media.length) {
		return removeNode(node);
	}

	// Several documents share a wrapping panel with even gaps between them; one sits on its own.
	let holder: HTMLElement = node;
	if (media.length > 1) {
		holder = document.createElement('div');
		holder.classList.add('docGroup');
		node.appendChild(holder);
	}
	media.forEach(({ url, fileName }) => {
		const file = fileName ?? url;
		const name = basename(file);
		const anchor = document.createElement('a');
		anchor.setAttribute('href', url);
		anchor.setAttribute('title', name);
		anchor.setAttribute('download', name);
		anchor.setAttribute('target', '_blank');
		anchor.classList.add('fileItem', 'clickable');
		// The icon is our own markup; the name is text, as a pasted link can name a file anything.
		const iconHolder = document.createElement('em');
		iconHolder.innerHTML = icon(extensionOf(file), 18);
		const label = document.createElement('span');
		label.classList.add('caption');
		label.setAttribute('spellcheck', 'false');
		label.textContent = name;
		anchor.append(iconHolder, label);
		holder.appendChild(anchor);
	});
	attachCloseButton({ node, media }, onclick);
	appendCaption(node, caption);
};

/** Embeds already drawn: Quill reuses a node while it lives, so each is drawn once. */
const hydrated = new WeakSet<HTMLElement>();

/**
 * Draws a media embed (image, video, documents) inside its <figure>, from the data on it.
 * Safe to call again: a figure is only drawn once. Markup saved with the HTML is replaced, so
 * its buttons work.
 */
export const hydrateMedia = (elId: string, onclick: (d: ClickData) => void) => {
	const el = document.getElementById(elId);
	if (el && !hydrated.has(el)) {
		hydrated.add(el);
		el.replaceChildren();
		const data = readEmbed(el);

		switch (el.dataset.kind) {
			case 'image':
				hydrateImage(el, data, onclick);
				break;
			case 'video':
				hydrateVideo(el, data, onclick);
				break;
			case 'doc':
				hydrateDocument(el, data, onclick);
		}
	}
};
