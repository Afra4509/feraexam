const crypto = require("crypto");

// Fallback defaults used only if Vercel Environment Variables are not yet set.
// Recommended: set VAULT_PIN and SESSION_SECRET in Vercel Project Settings -> Environment Variables.
const DEFAULT_PIN_SHA256 = "69c5d388b03c1736b1996e4083e2b79348b08702e61d984c3fc0aa9fd710c2b2"; // sha256("290208")
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString("hex");

function getSessionSecret() {
  return process.env.SESSION_SECRET || process.env.VAULT_PIN || EPHEMERAL_SECRET;
}

function verifyPin(pin) {
  if (typeof pin !== "string" || !/^\d{6}$/.test(pin)) return false;
  const envPin = process.env.VAULT_PIN;
  if (envPin) {
    const a = crypto.createHash("sha256").update(pin).digest();
    const b = crypto.createHash("sha256").update(envPin).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const digest = crypto.createHash("sha256").update(pin).digest();
  const expected = Buffer.from(DEFAULT_PIN_SHA256, "hex");
  return crypto.timingSafeEqual(digest, expected);
}

function signSession(ttlSeconds = 900) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifySession(cookieHeader) {
  if (!cookieHeader) return false;
  const match = cookieHeader.match(/(?:^|;\s*)_seb_sess=([^;]+)/);
  if (!match) return false;
  const parts = decodeURIComponent(match[1]).split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function computeInstallerToken(reqCode) {
  if (typeof reqCode !== "string" || !/^\d{6}$/.test(reqCode)) return null;
  const K = [6143, 8927, 3461, 7589, 1937, 9413, 4729, 8053];
  let state = 842719;
  for (let r = 0; r < 12; r++) {
    for (let i = 0; i < 6; i++) {
      const d = reqCode.charCodeAt(i) - 48;
      const idx = (i + r) % 8;
      state = (state * 37 + d * 29 + K[idx] + r * 251 + i * 73) % 10000000;
      const mix = ((K[(idx + 3) % 8] * 17) + Math.floor(state / 100)) % 1000000;
      state = (state ^ mix) % 10000000;
    }
  }
  return String(state % 1000000).padStart(6, "0");
}

module.exports = { verifyPin, signSession, verifySession, computeInstallerToken };
