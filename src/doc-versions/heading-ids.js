// Ids for the headings of a docs page, added when its markdown is compiled, so they are in the
// prerendered HTML: in-page links work without JavaScript, and the build can check them.

/** The introduction's place in the contents; it has no heading of its own. */
export const INTRODUCTION = 'introduction';

/** @param {string} text */
const slugify = (text) =>
	text
		.toLowerCase()
		.replace(/[`'"]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '') || 'section';

/**
 * @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: Node[] }} Node
 */

/** @param {Node} node @returns {string} */
const textOf = (node) => node.value ?? (node.children ?? []).map(textOf).join('');

/**
 * Rehype plugin: gives each `#` (after the first, the page's title), `##` and `###` heading an id
 * made from its text, numbered when the text repeats.
 */
export const headingIds = () => (/** @type {Node} */ tree) => {
	const used = new Set([INTRODUCTION]);
	let titled = false;
	for (const node of tree.children ?? []) {
		if (!['h1', 'h2', 'h3'].includes(node.tagName ?? '')) continue;
		if (node.tagName === 'h1' && !titled) {
			titled = true;
			continue;
		}
		const base = slugify(textOf(node));
		let id = base;
		for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
		used.add(id);
		node.properties = { ...node.properties, id };
	}
};
