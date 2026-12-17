import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexHtml = fs.readFileSync(path.join(repoRoot, 'public', 'index.html'), 'utf8');

test('client app avoids innerHTML and uses DOM APIs for grids', () => {
	assert.doesNotMatch(indexHtml, /\.innerHTML\b/, 'innerHTML must not be used');
	assert.match(indexHtml, /appendSudokuPuzzle\s*\(/);
	assert.match(indexHtml, /replaceChildren\s*\(/);
	assert.match(indexHtml, /textContent\s*=/);
	assert.match(indexHtml, /addEventListener\s*\(\s*['"]click['"]/);
});

test('static page shell and canonical URL unchanged', () => {
	assert.match(indexHtml, /id="sudokuContainer"/);
	assert.match(indexHtml, /function generateSudokus\s*\(/);
	assert.match(
		indexHtml,
	 /<link rel="canonical" href="https:\/\/sudoku\.rasok\.at\/"\s*\/>/,
	);
});

test('repo does not reference workers.dev preview hosts', () => {
	const skip = new Set([
		'node_modules',
		'package-lock.json',
		'SECURITY-HARDENING.md',
		'tests',
	]);

	function walk(dir, hits = []) {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			if (skip.has(entry.name)) {
				continue;
			}
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				walk(full, hits);
				continue;
			}
			if (!entry.isFile()) {
				continue;
			}
			const text = fs.readFileSync(full, 'utf8');
			// Hostname references only (ignore config keys like workers_dev in comments).
			if (/https?:\/\/[^\s"']*\.workers\.dev|https?:\/\/[^\s"']*\.pages\.dev/i.test(text)) {
				hits.push(path.relative(repoRoot, full));
			}
		}
		return hits;
	}

	const hits = walk(repoRoot);
	assert.deepEqual(hits, [], `workers.dev/pages.dev must not appear in: ${hits.join(', ')}`);
});