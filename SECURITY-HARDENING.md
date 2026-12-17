# Security hardening checklist

Scope: components **defined or deployed by this repository** only. Web response headers (CSP, HSTS, etc.) are out of scope per project policy.

Last reviewed: 2026-12-17

## Inventory

| Component | In repo |
|-----------|---------|
| Cloudflare Worker (static assets) | `wrangler.jsonc`, `public/` |
| GitHub Actions (deploy) | `.github/workflows/deploy.yml` |
| Dependabot | `.github/dependabot.yml` |
| Node.js / Wrangler (dev & CI) | `package.json`, `package-lock.json`, `.nvmrc` |
| Static client app | `public/index.html` (inline JS) |
| Docker / compose | — |
| systemd / nginx / PHP | — |
| Electron / mobile | — |

---

## Cloudflare Worker (`wrangler.jsonc`)

| Setting | Status | Notes |
|---------|--------|-------|
| `workers_dev: false` | Applied | No `*.workers.dev` URL referenced in repo/README |
| `preview_urls: false` | Applied | Reduces stray preview endpoints |
| Custom domain route only | Applied | `sudoku.rasok.at` |
| No resource bindings (KV/D1/R2/etc.) | Applied | Assets-only Worker |
| No `vars` / plaintext secrets in config | Applied | Deploy auth via GitHub encrypted secrets only |
| `compatibility_date` pinned | Applied | `2026-08-30` |
| `observability.enabled` | Applied | Logging/tracing for operations |
| `assets.not_found_handling: 404-page` | Applied | No SPA catch-all |
| `limits.cpu_ms` | Not applicable | Omitted: Free plan rejects on upload (100328) |
| `compatibility_flags` / `nodejs_compat` | Not applicable | No Node compat needed |
| Zone WAF / Bot Fight / SSL settings | Proposed | Managed on `rasok.at` zone in Cloudflare dashboard, not in Wrangler |
| Legacy `sudoku.javan.de` redirect | Not applicable (external) | **javan.de** zone Single Redirect; not owned by this repo |
| Cloudflare Access on Worker | Proposed | Would break public site; N/A for public generator |

---

## GitHub Actions (`.github/workflows/deploy.yml`)

| Setting | Status | Notes |
|---------|--------|-------|
| Top-level `permissions: contents: read` | Applied | Least privilege default |
| Job `permissions: contents: read` | Applied | No `write` / `packages` / `deployments` |
| Third-party actions pinned to commit SHA | Applied | `checkout` v4.2.2, `setup-node` v4.4.0 |
| `persist-credentials: false` | Applied | On checkout |
| `npm ci` (lockfile install) | Applied | Reproducible installs |
| `wrangler deploy --dry-run` before deploy | Applied | Catches config errors pre-upload |
| `workflow_dispatch` only on protected branches | Applied | No `pull_request_target` |
| `timeout-minutes: 15` | Applied | Bounded job runtime |
| OIDC deploy to Cloudflare (no long-lived token) | Proposed | Needs token migration; current `CLOUDFLARE_API_TOKEN` in repo secrets |

---

## Dependabot (`.github/dependabot.yml`)

| Setting | Status | Notes |
|---------|--------|-------|
| `npm` ecosystem | Applied | Weekly |
| `github-actions` ecosystem | Applied | Weekly |
| Docker / cargo / etc. | Not applicable | Not used in this repo |

---

## Secrets & repo hygiene (`.gitignore`, `public/.assetsignore`)

| Setting | Status | Notes |
|---------|--------|-------|
| Ignore `.env*`, keys, `.dev.vars*` | Applied | `.gitignore` |
| Block secrets from assets bundle | Applied | `public/.assetsignore` patterns |
| `robots.txt` Allow crawlers | Applied | Unchanged (`Allow: /`) |

---

## Node / Wrangler toolchain

| Setting | Status | Notes |
|---------|--------|-------|
| `engines.node` `>=22 <23` | Applied | `package.json` |
| `.nvmrc` | Applied | Local/CI alignment |
| Pinned `wrangler` version (no `^`) | Applied | Supply-chain reproducibility |
| `deploy:dry-run` script | Applied | `npm run deploy:dry-run` |

---

## Client runtime (`public/index.html`)

| Setting | Status | Notes |
|---------|--------|-------|
| No server-side PHP/Node | Not applicable | Static HTML + inline JS |
| XSS-safe DOM APIs (`textContent` vs `innerHTML`) | Proposed | App uses `innerHTML` for generated grids; refactor is a code change, not infra |
| Subresource Integrity for external scripts | Not applicable | No external script tags |