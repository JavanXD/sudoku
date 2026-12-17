import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('dependabot covers npm and github-actions', () => {
	const yml = fs.readFileSync(path.join(repoRoot, '.github', 'dependabot.yml'), 'utf8');
	assert.match(yml, /package-ecosystem:\s*npm/);
	assert.match(yml, /package-ecosystem:\s*"?github-actions"?/);
});

test('gitignore blocks common secret paths', () => {
	const gitignore = fs.readFileSync(path.join(repoRoot, '.gitignore'), 'utf8');
	assert.match(gitignore, /^\.env$/m);
	assert.match(gitignore, /^\.dev\.vars/m);
	assert.match(gitignore, /\*\.pem/m);
});

test('package.json pins wrangler and documents engines', () => {
	const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
	assert.match(pkg.devDependencies.wrangler, /^\d+\.\d+\.\d+$/, 'wrangler must be exact pin');
	assert.ok(pkg.scripts.test, 'npm test script required');
	assert.ok(pkg.engines?.node);
});