export type KeyType =
	| 'Backspace'
	| 'Tab'
	| 'Enter'
	| 'Shift'
	| 'Control'
	| 'Alt'
	| 'CapsLock'
	| 'Escape'
	| 'SpaceBar'
	| 'ArrowLeft'
	| 'ArrowRight'
	| 'ArrowUp'
	| 'ArrowDown'
	| 'Delete'
	| 'Meta';

export type ISKeyType = `is${KeyType}`;
// | 'isBackspace'
// | 'isTab'
// | 'isEnter'
// | 'isShift'
// | 'isControl'
// | 'isAlt'
// | 'isCapsLock'
// | 'isEscape'
// | 'isSpaceBar'
// | 'isArrowLeft'
// | 'isArrowRight'
// | 'isArrowUp'
// | 'isArrowDown'
// | 'isDelete'
// | 'isMeta';

export type KeyTypes = {
	[K in ISKeyType]: (event: KeyboardEvent) => boolean;
};

const _keys: { [key in KeyType]: string } = {
	Backspace: 'Backspace',
	Tab: 'Tab',
	Enter: 'Enter',
	Shift: 'Shift',
	Control: 'Control',
	Alt: 'Alt',
	CapsLock: 'CapsLock',
	Escape: 'Escape',
	SpaceBar: ' ',
	ArrowLeft: 'ArrowLeft',
	ArrowUp: 'ArrowUp',
	ArrowRight: 'ArrowRight',
	ArrowDown: 'ArrowDown',
	Delete: 'Delete',
	Meta: 'Meta'
};

const Keys: KeyTypes = {} as KeyTypes;

for (const [keyName, keyValue] of Object.entries(_keys)) {
	Keys[`is${keyName}` as ISKeyType] = (function (key: string) {
		return function (e: KeyboardEvent) {
			return e.key === key;
		};
	})(keyValue);
}

export default Keys;
