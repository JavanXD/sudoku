# Security hardening checklist

Scope: components **defined or deployed by this repository** only. Web response headers (CSP, HSTS, etc.) are out of scope per project policy.

Last reviewed: 2026-12-17 (phase 2)

## Automated guards

| Suite | Runs in | What it enforces |
|-------|---------|------------------|
| `npm test` (`tests/*.test.js`) | [CI](.github/workflows/ci.yml), [deploy](.github/workflows/deploy.yml) pre-deploy | Wrangler/workflow/client/repo posture (see sections below) |
| `scripts/live-smoke.sh` | [deploy](.github/workflows/deploy.yml) post-deploy | Live 200/404, robots Allow, canonical, no Access page, legacy 301 |

---

## Inventory

| Component | In repo |
|-----------|---------|
| Cloudflare Worker (static assets) | `wrangler.jsonc`, `public/` |
| GitHub Actions (CI + deploy) | `.github/workflows/ci.yml`, `.github/workflows/deploy.yml` |
| Dependabot | `.github/dependabot.yml` |
| Node.js / Wrangler (dev & CI) | `package.json`, `package-lock.json`, `.nvmrc` |
| Static client app | `public/index.html` (inline JS) |

---

## Cloudflare Worker (`wrangler.jsonc`)

| Setting | Status | Tests | Notes |
|---------|--------|-------|-------|
| `workers_dev: false` | Applied | `config-posture`, `static-client` (no `https://*.workers.dev` URLs) | Unchanged |
| `preview_urls: false` | Applied | `config-posture` | |
| `upload_source_maps: false` | Applied | `config-posture` | Phase 2 explicit disable |
| Custom domain route only | Applied | `config-posture` | `sudoku.rasok.at` |
| No resource bindings | Applied | `config-posture` | Assets-only Worker |
| No `vars` in config | Applied | `config-posture` | |
| `assets.not_found_handling: 404-page` | Applied | `config-posture`, `live-smoke` (unknown path 404) | |
| `observability.enabled` | Applied | `config-posture` | |
| `limits.cpu_ms` | Not applicable | — | Free plan upload error 100328 |
| Zone WAF / Bot Fight / SSL | Proposed | `live-smoke` (connectivity only) | **Dashboard** on `rasok.at` zone; not in Wrangler |
| Legacy `sudoku.javan.de` redirect | External | `live-smoke` (301 → rasok.at) | **javan.de** zone; not owned by this repo |
| Cloudflare Access on Worker | Proposed | `live-smoke` (reject Access HTML) | Would block public users |

---

## GitHub Actions

| Setting | Status | Tests | Notes |
|---------|--------|-------|-------|
| `permissions: contents: read` | Applied | `workflow-posture` | CI + deploy |
| Actions SHA-pinned | Applied | `workflow-posture` | |
| `persist-credentials: false` | Applied | `workflow-posture` | |
| `npm ci` + `npm test` | Applied | `workflow-posture`, `repo-hygiene` | |
| `wrangler deploy --dry-run` | Applied | `workflow-posture`, CI job | |
| Post-deploy `live-smoke.sh` | Applied | deploy workflow step | |
| OIDC deploy (no API token) | Proposed | — | Needs secret/token migration |

---

## Dependabot & hygiene

| Setting | Status | Tests | Notes |
|---------|--------|-------|-------|
| npm + github-actions | Applied | `repo-hygiene` | |
| `.gitignore` secret patterns | Applied | `repo-hygiene` | |
| `public/.assetsignore` | Applied | — | Manual review in phase 1 |
| `robots.txt` Allow crawlers | Applied | `config-posture`, `live-smoke` | Unchanged |

---

## Node / Wrangler toolchain

| Setting | Status | Tests | Notes |
|---------|--------|-------|-------|
| Pinned `wrangler` | Applied | `repo-hygiene` | |
| `engines` / `.nvmrc` | Applied | `repo-hygiene` | |

---

## Client runtime (`public/index.html`)

| Setting | Status | Tests | Notes |
|---------|--------|-------|-------|
| DOM APIs instead of `innerHTML` | Applied | `static-client` | Phase 2: `appendSudokuPuzzle`, `replaceChildren`, `addEventListener` |
| Subresource Integrity | Not applicable | — | No external scripts |