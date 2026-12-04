#!/usr/bin/env bash
# POST /v1/assess — secret key on server only
set -euo pipefail
BASE="${FRAUDLENS_BASE_URL:-https://fraudlens.io}"
KEY="${FRAUDLENS_SECRET_KEY:?set FRAUDLENS_SECRET_KEY=fk_sk_…}"
EMAIL="${1:-user@example.com}"
SESSION="${2:-}"
USER_ID="${3:-merchant-user-1}"

BODY=$(cat <<EOF
{"email":"$EMAIL","session_id":"$SESSION","user_id":"$USER_ID","context":{"flow":"signup"},"policy":"balanced"}
EOF
)

curl -sS -X POST "$BASE/v1/assess" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "X-Api-Key: $KEY" \
  -H "Idempotency-Key: signup_${EMAIL}_${USER_ID}" \
  -d "$BODY" | python -m json.tool 2>/dev/null || cat
