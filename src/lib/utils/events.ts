type AnyOf = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export const valueFrom = (e: Event) => {
	return (e.target as AnyOf).value;
};

export const targetFrom = (e: Event) => {
	return e.target as HTMLElement;
};

export const asKeyboardEvent = (e: Event) => {
	return e as KeyboardEvent;
};
