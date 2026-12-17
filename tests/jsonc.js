/** Strip // and block comments so wrangler.jsonc can be JSON.parse'd in tests. */
export function parseJsonc(text) {
	const withoutBlock = text.replace(/\/\*[\s\S]*?\*\//g, '');
	const withoutLine = withoutBlock.replace(/^\s*\/\/.*$/gm, '');
	return JSON.parse(withoutLine);
}