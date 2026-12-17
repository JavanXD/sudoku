import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SHA_PINNED_ACTION =
	/uses:\s*[\w-]+\/[\w-]+@[0-9a-f]{40}/i;
const FLOATING_ACTION =
	/uses:\s*[\w-]+\/[\w-]+@v\d+/i;

function loadWorkflow(name) {
	return fs.readFileSync(path.join(repoRoot, '.github', 'workflows', name), 'utf8');
}

test('deploy workflow least-privilege and supply-chain posture', () => {
	const yml = loadWorkflow('deploy.yml');

	assert.match(yml, /permissions:\s*\n\s*contents:\s*read/m);
	assert.match(yml, /persist-credentials:\s*false/);
	assert.match(yml, /wrangler deploy --dry-run/);
	assert.doesNotMatch(yml, /pull_request_target/i);
	assert.doesNotMatch(yml, FLOATING_ACTION, 'third-party actions must be SHA-pinned');
	assert.ok(SHA_PINNED_ACTION.test(yml), 'expected SHA-pinned actions');
});

test('CI workflow runs security tests on push', () => {
	const yml = loadWorkflow('ci.yml');
	assert.match(yml, /npm test/);
	assert.match(yml, /branches:\s*(\["main"\]|main)/);
	assert.doesNotMatch(yml, FLOATING_ACTION);
});