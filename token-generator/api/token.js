const { setNoCache, isSameOrigin, verifySession, computeInstallerToken } = require("./_lib");

module.exports = async (req, res) => {
  setNoCache(res);

  if (!isSameOrigin(req)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!verifySession(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  let body = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  } catch {
    return res.status(400).json({ error: "Invalid request" });
  }

  const requestCode = String(body.requestCode || "").trim();

  if (!/^\d{6}$/.test(requestCode)) {
    return res.status(400).json({ error: "Invalid 6-digit request code" });
  }

  const token = computeInstallerToken(requestCode);
  return res.status(200).json({ requestCode, token });
};
