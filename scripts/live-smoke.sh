#!/usr/bin/env bash
# Post-deploy smoke tests against production (and legacy redirect).
set -euo pipefail

BASE="${SMOKE_BASE_URL:-https://sudoku.rasok.at}"
LEGACY="${SMOKE_LEGACY_URL:-https://sudoku.javan.de}"

fail() {
	echo "live-smoke: $*" >&2
	exit 1
}

code="$(curl -sS -o /tmp/sudoku-index.html -w "%{http_code}" "${BASE}/")"
[[ "$code" == "200" ]] || fail "${BASE}/ returned HTTP ${code}"
grep -q 'Sudoku Generator Tool' /tmp/sudoku-index.html || fail 'homepage missing title'
grep -q 'rel="canonical" href="https://sudoku.rasok.at/"' /tmp/sudoku-index.html || fail 'canonical URL missing'
grep -qi 'cloudflare access' /tmp/sudoku-index.html && fail 'homepage looks like Cloudflare Access challenge'

code="$(curl -sS -o /tmp/sudoku-robots.txt -w "%{http_code}" "${BASE}/robots.txt")"
[[ "$code" == "200" ]] || fail "${BASE}/robots.txt returned HTTP ${code}"
grep -q 'Allow: /' /tmp/sudoku-robots.txt || fail 'robots.txt must Allow: /'
grep -q 'Disallow: /' /tmp/sudoku-robots.txt && fail 'robots.txt must not Disallow: /'

code="$(curl -sS -o /dev/null -w "%{http_code}" "${BASE}/sitemap.xml")"
[[ "$code" == "200" ]] || fail "${BASE}/sitemap.xml returned HTTP ${code}"

code="$(curl -sS -o /dev/null -w "%{http_code}" "${BASE}/__hardening-smoke-not-found__")"
[[ "$code" == "404" ]] || fail "unknown path should 404, got ${code}"

# Legacy host redirect (external zone; regression guard only).
legacy_headers="$(curl -sS -D - -o /dev/null --max-redirs 0 "${LEGACY}/" || true)"
echo "$legacy_headers" | grep -qi '^HTTP/.* 301' || fail "legacy ${LEGACY} should return 301"
echo "$legacy_headers" | grep -qi 'location:.*sudoku\.rasok\.at' || fail 'legacy redirect must target sudoku.rasok.at'

echo "live-smoke: all checks passed (${BASE})"