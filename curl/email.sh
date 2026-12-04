#!/usr/bin/env bash
# EmailRep-shaped GET /v1/email/{address}
set -euo pipefail
BASE="${FRAUDLENS_BASE_URL:-https://fraudlens.io}"
KEY="${FRAUDLENS_SECRET_KEY:?set FRAUDLENS_SECRET_KEY=fk_sk_…}"
EMAIL="${1:-user@mailinator.com}"

curl -sS "$BASE/v1/email/$(python -c "import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))" "$EMAIL")" \
  -H "Accept: application/json" \
  -H "X-Api-Key: $KEY" | python -m json.tool 2>/dev/null || cat
