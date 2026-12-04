#!/usr/bin/env python3
"""Minimal signup assess — secret key on server only."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request

BASE = (os.environ.get("FRAUDLENS_BASE_URL") or "https://fraudlens.io").rstrip("/")
KEY = os.environ.get("FRAUDLENS_SECRET_KEY") or os.environ.get("FROD_SECRET_KEY")


def main() -> int:
    if not KEY or KEY.startswith("fk_pk_"):
        print("Set FRAUDLENS_SECRET_KEY=fk_sk_…", file=sys.stderr)
        return 1

    email = sys.argv[1] if len(sys.argv) > 1 else "user@example.com"
    session_id = sys.argv[2] if len(sys.argv) > 2 else os.environ.get("FRAUDLENS_SESSION_ID")
    user_id = sys.argv[3] if len(sys.argv) > 3 else os.environ.get("FRAUDLENS_USER_ID", "merchant-user-1")

    body = {
        "email": email,
        "session_id": session_id,
        "user_id": user_id,
        "context": {"flow": "signup"},
        "policy": "balanced",
    }
    req = urllib.request.Request(
        BASE + "/v1/assess",
        data=json.dumps(body).encode(),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-Api-Key": KEY,
            "Idempotency-Key": f"signup_{email}_{user_id}",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        print(e.read().decode(), file=sys.stderr)
        return 1

    print(json.dumps(data, indent=2))
    if data.get("action") == "block":
        return 3
    if data.get("action") == "challenge":
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
