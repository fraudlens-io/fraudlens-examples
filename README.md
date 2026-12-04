# FraudLens examples

Copy-paste **hang + assess** for signup / login fraud.  
Email reputation + live session coherence → suggested `allow | challenge | block`. **You enforce.**

| | |
|---|---|
| Site | [fraudlens.io](https://fraudlens.io) |
| Docs | [Integrate](https://fraudlens.io/docs/integrate/) · [Placement](https://fraudlens.io/docs/placement/) · [API](https://fraudlens.io/docs/api/) |
| OpenAPI | [`openapi/openapi.json`](./openapi/openapi.json) · live: https://fraudlens.io/api/openapi.json |
| Postman | [`postman/FraudLens.postman_collection.json`](./postman/FraudLens.postman_collection.json) |
| Get keys | [fraudlens.io/get-started](https://fraudlens.io/get-started/) |

> Scoring weights, harvest DNS DB, and server internals stay proprietary. This repo is **clients + examples only** (MIT).

## 60-second quickstart

1. Create keys at [get-started](https://fraudlens.io/get-started/) — `fk_pk_*` (browser) + `fk_sk_*` (server).
2. Hang collect on the signup page ([`hang/index.html`](./hang/index.html)).
3. On submit, call assess from your **server** with the same `session_id` + your merchant `user_id`:

```bash
export FRAUDLENS_SECRET_KEY=fk_sk_…
bash curl/assess.sh user@example.com ses_… merchant-user-1
```

## Layout

| Path | What |
|------|------|
| [`curl/`](./curl) | CLI assess + EmailRep-shaped email GET |
| [`hang/`](./hang) | Minimal HTML — `FX.auto` + publishable key |
| [`nodejs-signup/`](./nodejs-signup) | Node 18+ assess (no deps) |
| [`express-signup/`](./express-signup) | Express route: allow / challenge / block |
| [`python-signup/`](./python-signup) | Python stdlib assess |
| [`php-signup/`](./php-signup) | PHP cURL assess |
| [`emailrep-dropin/`](./emailrep-dropin) | Swap `emailrep.io` → `GET /v1/email` |
| [`clients/go/`](./clients/go) | Thin Go client |
| [`clients/php/`](./clients/php) | Thin PHP client |
| [`openapi/`](./openapi) | OpenAPI 3 snapshot |
| [`postman/`](./postman) | Postman collection |
| [`webrtc-dns-lab/`](./webrtc-dns-lab) | **Traffic magnet:** browser lab ICE vs HTTP exit (no API key) |
| [`cli/`](./cli) | Thin CLI: `email` / `assess` / `health` |
| [`nextjs-signup/`](./nextjs-signup) | Next.js App Router assess pattern |
| [`ci/`](./.github/workflows) | CI smoke workflow example |

Official thin SDKs: [`fraudlens-js`](https://github.com/fraudlens-io/fraudlens-js) · [`fraudlens-python`](https://github.com/fraudlens-io/fraudlens-python)

## How to use `action`

| `action` | Suggested UX |
|----------|----------------|
| `allow` | Continue |
| `challenge` | MFA / email OTP / soft captcha — keep session |
| `block` | Deny; store `request_id` for support |

Higher `score` = higher fraud risk. Soft public DNS alone should stay yellow, not a hard ban.  
Playbooks: [challenge without killing conversion](https://fraudlens.io/blog/challenge-without-killing-conversion.html) · [shadow pilot](https://fraudlens.io/blog/shadow-mode-antifraud-pilot.html)

## Hard rules

- **Secret key only on the server** — never `fk_sk_*` in the browser.
- Hang [`frod.js` / `c.js`](https://fraudlens.io/docs/placement/) so `device_token` reaches assess.
- Pass **your** end-user id as `user_id` — FraudLens never invents it.
- Send `Idempotency-Key` on signup retries.
- Fail open if you must: timeout → allow + log (examples can be strict; production often soft-fails).

## Why this beats “email + IP list only”

Residential proxies look clean to historical lists. Live coherence (DNS / WebRTC / path) is what this stack adds next to mailbox reputation — see [detect residential proxies](https://fraudlens.io/blog/detect-residential-proxy-dns-leak.html).

## Topics / search

`antifraud` · `email-reputation` · `fraud-detection` · `signup-fraud` · `dns` · `webrtc` · `openapi` · `emailrep`

## License

MIT for example code. FraudLens Cloud API is proprietary.

