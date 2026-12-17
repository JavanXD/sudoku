import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { parseJsonc } from './jsonc.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('wrangler.jsonc hardening posture', () => {
	const raw = fs.readFileSync(path.join(repoRoot, 'wrangler.jsonc'), 'utf8');
	const cfg = parseJsonc(raw);

	assert.equal(cfg.workers_dev, false, 'workers_dev must stay false');
	assert.equal(cfg.preview_urls, false, 'preview_urls must stay false');
	assert.equal(cfg.upload_source_maps, false, 'upload_source_maps must stay false');
	assert.ok(cfg.compatibility_date, 'compatibility_date must be set');
	assert.equal(cfg.observability?.enabled, true, 'observability should remain enabled');
	assert.equal(cfg.assets?.not_found_handling, '404-page', 'expect real 404 for unknown paths');
	assert.deepEqual(
		cfg.routes?.map((r) => r.pattern),
		['sudoku.rasok.at'],
		'only canonical custom domain route',
	);
	assert.equal(cfg.vars, undefined, 'no plaintext vars in wrangler config');

	const bindingKeys = [
		'kv_namespaces',
		'd1_databases',
		'r2_buckets',
		'services',
		'durable_objects',
		'queues',
		'hyperdrive',
	];
	for (const key of bindingKeys) {
		assert.equal(cfg[key], undefined, `unexpected binding ${key}`);
	}
});

test('robots.txt allows crawlers and AI bots', () => {
	const robots = fs.readFileSync(path.join(repoRoot, 'public', 'robots.txt'), 'utf8');
	assert.match(robots, /Allow:\s*\//);
	assert.doesNotMatch(robots, /Disallow:\s*\//i);
	assert.match(robots, /Sitemap:\s*https:\/\/sudoku\.rasok\.at\/sitemap\.xml/);
});