const crypto = require("crypto");

const DEFAULT_PIN_SHA256 = "9243a3d107820634d1a0dd0620f738a3f7fbe2bc89c11ce524ef2a3bbb12eec1"; // sha256("290208")
const FALLBACK_SECRET = crypto.createHash("sha256").update(DEFAULT_PIN_SHA256 + "|SEB_VAULT_SESS_KEY").digest("hex");

function getSessionSecret() {
  return process.env.SESSION_SECRET || process.env.VAULT_PIN || FALLBACK_SECRET;
}

function setNoCache(res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
}

function isSameOrigin(req) {
  const host = req.headers.host;
  const origin = req.headers.origin;
  const secFetchSite = req.headers["sec-fetch-site"];
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }
  if (origin && host) {
    try {
      const u = new URL(origin);
      if (u.host !== host) return false;
    } catch {
      return false;
    }
  }
  return true;
}

function uaDigest(req) {
  const ua = String((req && req.headers && req.headers["user-agent"]) || "");
  return crypto.createHash("sha256").update(ua).digest("hex").slice(0, 16);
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

function signSession(req, ttlSeconds = 300) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(12).toString("hex");
  const uah = uaDigest(req);
  const payload = `${exp}.${nonce}.${uah}`;
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifySession(req) {
  const cookieHeader = req && req.headers && req.headers.cookie;
  if (!cookieHeader) return false;
  const match = cookieHeader.match(/(?:^|;\s*)_seb_sess=([^;]+)/);
  if (!match) return false;
  const parts = decodeURIComponent(match[1]).split(".");
  if (parts.length !== 4) return false;
  const [expStr, nonce, uah, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  if (uah !== uaDigest(req)) return false;

  const payload = `${expStr}.${nonce}.${uah}`;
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

module.exports = { setNoCache, isSameOrigin, verifyPin, signSession, verifySession, computeInstallerToken };
