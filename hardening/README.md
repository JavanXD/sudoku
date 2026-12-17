# Hardening artifacts in this repository

Configuration that hardens **infrastructure and runtime** for the Sudoku project lives beside the component it configures, or here when the platform expects files outside the app tree.

| Path | Applies to |
|------|------------|
| `wrangler.jsonc` | Cloudflare Worker + static assets (deployed via `npm run deploy` / GitHub Actions) |
| `.github/workflows/deploy.yml` | GitHub Actions deploy pipeline |
| `.github/dependabot.yml` | Automated dependency updates (npm, github-actions) |
| `.gitignore` | Prevent committing secrets and local env files |
| `public/.assetsignore` | Exclude non-publishable files from the assets bundle |
| `tests/*.test.js` | Config/client/workflow posture (`npm test`) |
| `scripts/live-smoke.sh` | Post-deploy checks against production (deploy workflow) |

**Not automated from this repo** (documented as *proposed* in `SECURITY-HARDENING.md`):

- `sudoku.javan.de` legacy redirect (Cloudflare **javan.de** zone Single Redirect)
- Zone-level settings for `rasok.at` (e.g. SSL mode, WAF rules) if not expressed in Wrangler