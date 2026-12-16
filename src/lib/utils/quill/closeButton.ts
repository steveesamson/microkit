import type { ClickData } from '$lib/types.js';
// import { useStore } from 'svesta';

// export const attachCloseButton = (node: HTMLElement, file: string, mediaType: 'image' | 'video' | 'doc') => {
export const attachCloseButton = (data: ClickData, onclick: (d: ClickData) => void) => {
	if (!data.node) return;
	const closeButton = document.createElement('button');
	// closeButton.setAttribute('data-type', type);
	// closeButton.setAttribute('data-source', src);
	closeButton.classList.add('closeBlotButton');
	closeButton.innerHTML = `<svg fill='currentColor' xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill-rule="evenodd" clip-rule="evenodd"><path d="M19 24H5a2 2 0 0 1-2-2V5H2V3h6V1.5C8 .673 8.673 0 9.5 0h5c.825 0 1.5.671 1.5 1.5V3h6v2h-1v17a2 2 0 0 1-2 2m0-19H5v16.5a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5zm-9 4a1 1 0 0 0-2 0v9a1 1 0 0 0 2 0zm6 0a1 1 0 0 0-2 0v9a1 1 0 0 0 2 0zm-2-7h-4v1h4z"/></svg>`;
	// closeButton.appendChild(document.createTextNode('Remove'));
	data.node.appendChild(closeButton);
	closeButton.addEventListener('click', (e) => {
		e.preventDefault();
		onclick(data);
	});
	// closeButton.addEventListener('click', (e) => {
	// 	e.preventDefault();
	// 	if (confirm('Sure you want to remove this?')) {
	// 		node.parentNode?.removeChild(node);
	// 		// if (file) {
	// 		// 	// useStore('core').dropS3({ file, mediaType });
	// 		// 	useStore('core').post('/despace', { file, mediaType });
	// 		// }
	// 	}
	// }, false);
};
// export const attachXButton = (node: HTMLElement, file: string, mediaType: string) => {
export const attachXButton = (data: ClickData, onclick: (d: ClickData) => void) => {
	if (!data.node) return;
	const closeButton = document.createElement('button');
	closeButton.setAttribute('type', 'button');
	// closeButton.setAttribute('data-type', type);
	// closeButton.setAttribute('data-source', src);
	closeButton.classList.add('removeBlot');
	closeButton.innerHTML = `<svg fill='currentColor' viewBox='0 0 24 24' height='18' width='18'><path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm4.151 17.943l-4.143-4.102-4.117 4.159-1.833-1.833 4.104-4.157-4.162-4.119 1.833-1.833 4.155 4.102 4.106-4.16 1.849 1.849-4.1 4.141 4.157 4.104-1.849 1.849z"/></svg>`;
	data.node.appendChild(closeButton);
	closeButton.addEventListener('click', async (e) => {
		e.preventDefault();
		onclick(data);
	});
	// closeButton.addEventListener('click', async (e) => {
	// 	e.preventDefault();
	// 	if (confirm('Sure you want to remove this?')) {
	// 		const parent = node.parentNode;
	// 		if (parent) {
	// 			parent.removeChild(node);
	// 			if (!parent.firstChild) {
	// 				parent.parentNode?.removeChild(parent);
	// 			}
	// 		}

	// 		// if (file) {
	// 		// 	useStore('core').post('/despace', { file, mediaType });
	// 		// }
	// 	}
	// }, false);
};
