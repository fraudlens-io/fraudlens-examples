/**
 * Express signup gate — secret key on server only.
 * Browser must hang collect first (see ../hang/index.html).
 */
import http from "node:http";

const BASE = (process.env.FRAUDLENS_BASE_URL || "https://fraudlens.io").replace(/\/$/, "");
const KEY = process.env.FRAUDLENS_SECRET_KEY;

if (!KEY || KEY.startsWith("fk_pk_")) {
  console.error("Set FRAUDLENS_SECRET_KEY=fk_sk_…");
  process.exit(1);
}

async function assess({ email, session_id, user_id }) {
  const res = await fetch(`${BASE}/v1/assess`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Api-Key": KEY,
      "Idempotency-Key": `signup_${email}_${user_id}`,
    },
    body: JSON.stringify({
      email,
      session_id,
      user_id,
      context: { flow: "signup" },
      policy: "balanced",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || res.statusText);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/signup") {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    let body = {};
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "invalid_json" }));
    }

    const email = body.email;
    const session_id = body.session_id || body.frod_session_id;
    const user_id = body.user_id || email; // demo only — use your real end-user id

    try {
      const result = await assess({ email, session_id, user_id });
      if (result.action === "block") {
        res.writeHead(403, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "signup_blocked", request_id: result.request_id }));
      }
      if (result.action === "challenge") {
        res.writeHead(401, { "Content-Type": "application/json" });
        return res.end(
          JSON.stringify({ error: "challenge_required", request_id: result.request_id, score: result.score }),
        );
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, request_id: result.request_id, action: result.action }));
    } catch (e) {
      res.writeHead(e.status || 502, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: e.message, body: e.body }));
    }
  }

  res.writeHead(404);
  res.end();
});

const port = Number(process.env.PORT || 3456);
server.listen(port, () => console.log(`signup gate on :${port}  POST /signup`));
