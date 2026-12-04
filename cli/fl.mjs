#!/usr/bin/env node
/**
 * Thin CLI — secret key only. Hang browser collect separately for live network.
 */
const BASE = (process.env.FRAUDLENS_BASE_URL || "https://fraudlens.io").replace(/\/$/, "");
const KEY = process.env.FRAUDLENS_SECRET_KEY || process.env.FROD_SECRET_KEY;

async function req(method, path, body) {
  if (!KEY || KEY.startsWith("fk_pk_")) {
    console.error("Set FRAUDLENS_SECRET_KEY=fk_sk_…");
    process.exit(1);
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      "X-Api-Key": KEY,
      ...(body ? { "Content-Type": "application/json", "Idempotency-Key": `cli_${Date.now()}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  console.log(JSON.stringify(data, null, 2));
  if (!res.ok) process.exit(1);
  if (data.action === "block") process.exit(3);
  if (data.action === "challenge") process.exit(2);
}

const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === "email" && a) await req("GET", `/v1/email/${encodeURIComponent(a)}`);
else if (cmd === "assess" && a) {
  await req("POST", "/v1/assess", {
    email: a,
    session_id: b || undefined,
    user_id: c || "cli-user",
    context: { flow: "signup" },
  });
} else if (cmd === "health") await req("GET", "/v1/health");
else {
  console.log(`Usage:
  node fl.mjs health
  node fl.mjs email user@example.com
  node fl.mjs assess user@example.com [session_id] [user_id]`);
  process.exit(1);
}
