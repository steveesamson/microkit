import { describe, expect, it } from 'vitest';
import { accepts, acceptedList, acceptedNoun, acceptsType, dropCaption } from './accepts.js';

const file = (name: string, type = '') => new File(['x'], name, { type });

describe('accepts', () => {
	it('takes anything without accept, or with a wildcard', () => {
		expect(accepts(file('a.exe'))).toBe(true);
		expect(accepts(file('a.exe'), null)).toBe(true);
		expect(accepts(file('a.exe'), '*')).toBe(true);
		expect(accepts(file('a.exe'), '*/*')).toBe(true);
	});

	it('matches extensions by file name, ignoring case and spaces', () => {
		expect(accepts(file('CV.PDF'), '.doc, .pdf')).toBe(true);
		expect(accepts(file('cv.pdf.exe'), '.pdf')).toBe(false);
	});

	it('matches MIME types and MIME wildcards', () => {
		expect(accepts(file('a.png', 'image/png'), 'image/*')).toBe(true);
		expect(accepts(file('a.png', 'image/png'), 'image/png')).toBe(true);
		expect(accepts(file('a.mp4', 'video/mp4'), 'image/*')).toBe(false);
	});
});

describe('acceptedNoun', () => {
	it.each([
		['.png,.jpg', 'image'],
		['image/*', 'image'],
		['.mp4, .mov', 'video'],
		['video/*', 'video'],
		['.pdf,.doc,.docx', 'document'],
		['text/*', 'document'],
		['application/pdf', 'document']
	])('names %s as %s', (accept, noun) => {
		expect(acceptedNoun(accept)).toBe(noun);
	});

	it.each([[undefined], [''], ['*'], ['.zip'], ['.pdf,.png']])(
		'falls back to "file" for %s',
		(accept) => {
			expect(acceptedNoun(accept)).toBe('file');
		}
	);
});

describe('dropCaption', () => {
	it('says how many', () => {
		expect(dropCaption('image', true)).toBe('Drop images here, or click to choose');
		expect(dropCaption('document', false)).toBe('Drop a document here, or click to choose');
	});

	it('uses "an" before a vowel', () => {
		expect(dropCaption('image', false)).toBe('Drop an image here, or click to choose');
	});
});

describe('acceptedList', () => {
	it('lists the entries for showing', () => {
		expect(acceptedList('.pdf,.doc , .docx')).toBe('.pdf, .doc, .docx');
	});

	it('is empty when anything goes', () => {
		expect(acceptedList(undefined)).toBeUndefined();
		expect(acceptedList('*')).toBeUndefined();
		expect(acceptedList('*/*')).toBeUndefined();
	});
});

describe('acceptsType', () => {
	const documents = '.doc,.docx,.pdf,.xls,.xlsx,.txt,.csv,.conf,.properties';

	it('accepts a type an extension maps to', () => {
		expect(acceptsType('application/pdf', '.pdf,.doc')).toBe(true);
		expect(acceptsType('image/jpeg', '.jpg')).toBe(true);
	});

	it('accepts by MIME type or wildcard', () => {
		expect(acceptsType('image/png', 'image/*')).toBe(true);
		expect(acceptsType('text/plain', '*')).toBe(true);
		expect(acceptsType('anything', undefined)).toBe(true);
	});

	it('rejects a typed file nothing matches', () => {
		expect(acceptsType('image/png', '.pdf,.doc')).toBe(false);
		expect(acceptsType('video/mp4', 'image/*')).toBe(false);
	});

	it('rejects a typed file even when accept has extensions with no known type', () => {
		expect(acceptsType('image/png', documents)).toBe(false);
	});

	it("can't tell for an untyped file", () => {
		expect(acceptsType('', '.png')).toBeUndefined();
		expect(acceptsType('', documents)).toBeUndefined();
	});
});
