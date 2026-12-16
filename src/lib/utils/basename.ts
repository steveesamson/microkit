const baseName = function (path: string) {
	if (!path) return path;
	let lookfor = '';
	if (path.indexOf('\\') > -1) {
		lookfor = '\\';
	} else if (path.indexOf('/') > -1) {
		lookfor = '/';
	} else {
		return path;
	}
	const idx = path.lastIndexOf(lookfor);
	return path.substring(idx + 1);
};

export default baseName;
