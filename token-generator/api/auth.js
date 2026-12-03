const { setNoCache, isSameOrigin, verifyPin, signSession } = require("./_lib");

const attempts = new Map();

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  return (Array.isArray(fwd) ? fwd[0] : (fwd || "")).split(",")[0].trim() || "unknown";
}

module.exports = async (req, res) => {
  setNoCache(res);

  if (!isSameOrigin(req)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  if (req.method === "DELETE") {
    const isHttps = req.headers["x-forwarded-proto"] === "https";
    res.setHeader("Set-Cookie", `_seb_sess=; Path=/; HttpOnly;${isHttps ? " Secure;" : ""} SameSite=Strict; Max-Age=0`);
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

  let body = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  } catch {
    return res.status(400).json({ error: "Invalid request" });
  }

  const pin = String(body.pin || "").trim();

  if (!verifyPin(pin)) {
    rec.count += 1;
    if (rec.count >= 7) rec.lockedUntil = now + 900000;
    else if (rec.count >= 5) rec.lockedUntil = now + 300000;
    else if (rec.count >= 3) rec.lockedUntil = now + 60000;
    attempts.set(ip, rec);

    await new Promise((r) => setTimeout(r, 500));
    const retryAfter = rec.lockedUntil > now ? Math.ceil((rec.lockedUntil - now) / 1000) : 0;
    return res.status(retryAfter ? 429 : 401).json({
      error: retryAfter ? "Too many attempts" : "Invalid PIN",
      attempts: rec.count,
      retryAfter
    });
  }

  attempts.delete(ip);
  const token = signSession(req, 300);
  const isHttps = req.headers["x-forwarded-proto"] === "https";
  // Session-only cookie (no Max-Age) so it never persists across browser restarts,
  // and revoked on every page refresh by client DELETE /api/auth.
  res.setHeader(
    "Set-Cookie",
    `_seb_sess=${encodeURIComponent(token)}; Path=/; HttpOnly;${isHttps ? " Secure;" : ""} SameSite=Strict`
  );
  return res.status(200).json({ ok: true });
};
