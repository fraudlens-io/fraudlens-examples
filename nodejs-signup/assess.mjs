/**
 * Minimal signup assess — secret key on server only.
 * Hang frod.js in the browser so session_id reaches this call.
 */
const BASE = (process.env.FRAUDLENS_BASE_URL || "https://fraudlens.io").replace(/\/$/, "");
const KEY = process.env.FRAUDLENS_SECRET_KEY || process.env.FROD_SECRET_KEY;

if (!KEY || KEY.startsWith("fk_pk_")) {
  console.error("Set FRAUDLENS_SECRET_KEY=fk_sk_… (never fk_pk_ on the server SDK path)");
  process.exit(1);
}

const email = process.argv[2] || "user@example.com";
const sessionId = process.argv[3] || process.env.FRAUDLENS_SESSION_ID;
const userId = process.argv[4] || process.env.FRAUDLENS_USER_ID || "merchant-user-1";

const body = {
  email,
  session_id: sessionId,
  user_id: userId, // YOUR end-user id — do not invent a new UUID every request
  context: { flow: "signup" },
  policy: "balanced",
};

const res = await fetch(`${BASE}/v1/assess`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Api-Key": KEY,
    "Idempotency-Key": `signup_${email}_${userId}`,
  },
  body: JSON.stringify(body),
});

const data = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(data);
  process.exit(1);
}

console.log(JSON.stringify(data, null, 2));

// You own the switch:
if (data.action === "block") process.exitCode = 3;
else if (data.action === "challenge") process.exitCode = 2;
// allow → 0
