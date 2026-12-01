const { verifyPin, signSession, verifySession } = require("./_lib");

// Best-effort in-memory rate limit per warm serverless instance
const attempts = new Map();

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  return (Array.isArray(fwd) ? fwd[0] : (fwd || "")).split(",")[0].trim() || "unknown";
}

module.exports = async (req, res) => {
  if (req.method === "GET") {
    const authed = verifySession(req.headers.cookie);
    return res.status(authed ? 200 : 401).json({ authenticated: authed });
  }

  if (req.method === "DELETE") {
    res.setHeader("Set-Cookie", "_seb_sess=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0");
    return res.status(200).json({ ok: true });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip = getClientIp(req);
  const now = Date.now();
  const rec = attempts.get(ip) || { count: 0, lockedUntil: 0 };

  if (rec.lockedUntil > now) {
    const retryAfter = Math.ceil((rec.lockedUntil - now) / 1000);
    return res.status(429).json({ error: "Too many attempts", retryAfter });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const pin = String(body.pin || "").trim();

  if (!verifyPin(pin)) {
    rec.count += 1;
    if (rec.count >= 7) rec.lockedUntil = now + 900000;
    else if (rec.count >= 5) rec.lockedUntil = now + 300000;
    else if (rec.count >= 3) rec.lockedUntil = now + 30000;
    attempts.set(ip, rec);

    // Constant small delay to slow automated probing
    await new Promise((r) => setTimeout(r, 250));
    const retryAfter = rec.lockedUntil > now ? Math.ceil((rec.lockedUntil - now) / 1000) : 0;
    return res.status(retryAfter ? 429 : 401).json({
      error: retryAfter ? "Too many attempts" : "Invalid PIN",
      attempts: rec.count,
      retryAfter
    });
  }

  attempts.delete(ip);
  const token = signSession(900);
  res.setHeader(
    "Set-Cookie",
    `_seb_sess=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=900`
  );
  return res.status(200).json({ ok: true });
};
