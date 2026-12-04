# WebRTC + DNS lab (educational)

Browser-only demo: compare **HTTP exit IP** vs **WebRTC ICE** candidates.  
No FraudLens scoring weights — raw signals you can see yourself.

This is the FingerprintJS/BotD pattern: **useful free lab → Cloud API for decisions.**

## Run (canonical)

**Use this URL** (avoids Chrome “lookalike” warning for `*.github.io`):

→ **https://fraudlens.io/lab/webrtc/**

GitHub Pages mirror: https://fraudlens-io.github.io/webrtc-dns-lab/  
If Chrome asks “maybe you meant fraudlens.io?” → click **Пропустить / Skip**, not the blue “go to fraudlens.io” button.

Local:

```bash
npx --yes serve .
```


Click **Run lab**. You get:

- Public HTTP IP (via a public echo service)
- ICE `srflx` / host candidates from a short `RTCPeerConnection` gather
- A plain-English coherence hint (match / mismatch / missing)

## What this is not

- Not a ban list
- Not our production DNS canary / ECS pipeline
- Not a substitute for `/v1/assess`

Soft gaps (WebRTC disabled, privacy DNS) are **yellow**, not proof of fraud.

## Next step

Hang collect + assess: [../hang](../hang) · [docs/placement](https://fraudlens.io/docs/placement/)  
Deep dive: [WebRTC + ECS article](https://fraudlens.io/blog/webrtc-ecs-signals.html)
