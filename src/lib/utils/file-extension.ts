const ext = function (fileName: string) {
	const result = fileName.split('.');
	return result.length === 1 ? '' : result.pop();
};

export default ext;
