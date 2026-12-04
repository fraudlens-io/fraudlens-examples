# Next.js App Router — signup assess

Pattern eng search for: **Next.js + antifraud**.

1. Hang [`../hang`](../hang) (or `/c.js`) on the signup page.
2. In a Route Handler, call assess with `fk_sk_*`:

```ts
// app/api/signup/route.ts
import { Frod } from "fraudlens-js";

const fl = new Frod({ secretKey: process.env.FRAUDLENS_SECRET_KEY! });

export async function POST(req: Request) {
  const body = await req.json();
  const assessed = await fl.assess(
    {
      email: body.email,
      session_id: body.session_id,
      user_id: body.user_id, // YOUR id
      context: { flow: "signup" },
    },
    { idempotencyKey: crypto.randomUUID() },
  );
  if (assessed.action === "block") {
    return Response.json({ ok: false, request_id: assessed.request_id }, { status: 403 });
  }
  if (assessed.action === "challenge") {
    return Response.json({ ok: false, mfa: true, request_id: assessed.request_id }, { status: 401 });
  }
  return Response.json({ ok: true });
}
```

Docs: https://fraudlens.io/docs/integrate/node/
