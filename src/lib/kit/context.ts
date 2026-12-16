import { getContext, hasContext, setContext } from 'svelte';
import type { MicroFormReturn } from '@steveesamson/microform';

/** What <Form> and its fields need from microform(): set by microkit(), read below it. */
export type KitContext = Pick<
	MicroFormReturn,
	'form' | 'values' | 'errors' | 'files' | 'submit' | 'sanity' | 'reset'
>;

const KIT = Symbol('microkit');
const IN_FORM = Symbol('microkit-form');

/** Called by microkit(), so it must run while a component initialises, like setContext. */
export const setKit = (kit: KitContext) => setContext(KIT, kit);

const kitFor = (component: string): KitContext => {
	const kit = getContext<KitContext | undefined>(KIT);
	if (!kit) {
		throw new Error(
			`microkit: <${component}> needs ukit() to be called in this component or one above it.`
		);
	}
	return kit;
};

/** For <Form>: the kit, and marks its children as inside a form. */
export const enterForm = (): KitContext => {
	const kit = kitFor('Form');
	setContext(IN_FORM, true);
	return kit;
};

/** For a field: the kit. Throws outside a <Form>, where submit would never see the field. */
export const getKit = (component: string): KitContext => {
	const kit = kitFor(component);
	if (!hasContext(IN_FORM)) {
		throw new Error(`microkit: <${component}> must be inside a <Form>.`);
	}
	return kit;
};
