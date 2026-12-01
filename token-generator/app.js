(function () {
  const gateView = document.getElementById("gateView");
  const vaultView = document.getElementById("vaultView");
  const pinInput = document.getElementById("pinInput");
  const togglePinBtn = document.getElementById("togglePinBtn");
  const gateError = document.getElementById("gateError");
  const gateStatus = document.getElementById("gateStatus");

  const reqInput = document.getElementById("reqInput");
  const clearReqBtn = document.getElementById("clearReqBtn");
  const genBtn = document.getElementById("genBtn");
  const resultBox = document.getElementById("resultBox");
  const tokenValue = document.getElementById("tokenValue");
  const copyBtn = document.getElementById("copyBtn");
  const historyList = document.getElementById("historyList");
  const clearHistBtn = document.getElementById("clearHistBtn");
  const lockBtn = document.getElementById("lockBtn");

  let busy = false;
  let lockTimer = null;
  let scrambleTimer = null;
  let history = [];

  function openVault() {
    gateView.classList.add("leaving");
    setTimeout(() => {
      gateView.classList.add("hidden");
      gateView.classList.remove("leaving");
      vaultView.classList.remove("hidden");
      reqInput.focus();
    }, 200);
  }

  function showGate() {
    vaultView.classList.add("hidden");
    gateView.classList.remove("hidden");
    pinInput.value = "";
    pinInput.disabled = false;
    pinInput.focus();
  }

  function resetAllAndRevoke() {
    history = [];
    renderHistory();
    reqInput.value = "";
    tokenValue.textContent = "------";
    resultBox.classList.remove("ready");
    copyBtn.disabled = true;
    fetch("/api/auth", { method: "DELETE", credentials: "same-origin", cache: "no-store" }).catch(() => {});
    showGate();
  }

  // Always revoke any previous session on page load/refresh or bfcache restore
  resetAllAndRevoke();
  window.addEventListener("pageshow", (ev) => {
    if (ev.persisted) resetAllAndRevoke();
  });

  togglePinBtn.addEventListener("click", () => {
    const isPw = pinInput.type === "password";
    pinInput.type = isPw ? "text" : "password";
    togglePinBtn.textContent = isPw ? "Hide" : "Show";
  });

  function startCooldown(seconds) {
    if (lockTimer) clearInterval(lockTimer);
    let rem = seconds;
    pinInput.disabled = true;
    gateError.textContent = `Locked for ${rem}s`;
    lockTimer = setInterval(() => {
      rem -= 1;
      if (rem <= 0) {
        clearInterval(lockTimer);
        lockTimer = null;
        pinInput.disabled = false;
        gateError.textContent = "";
        pinInput.focus();
      } else {
        gateError.textContent = `Locked for ${rem}s`;
      }
    }, 1000);
  }

  async function tryAuth(pin) {
    if (busy) return;
    busy = true;
    pinInput.disabled = true;
    gateStatus.textContent = "Verifying...";
    gateError.textContent = "";

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin })
      });
      const data = await res.json().catch(() => ({}));
      gateStatus.textContent = "";

      if (res.ok && data.ok) {
        openVault();
      } else {
        if (res.status === 429 && data.retryAfter) {
          startCooldown(data.retryAfter);
        } else {
          pinInput.disabled = false;
          gateError.textContent = data.error || "Invalid PIN";
        }
        gateView.classList.remove("shake");
        void gateView.offsetWidth;
        gateView.classList.add("shake");
        pinInput.value = "";
        if (!pinInput.disabled) pinInput.focus();
      }
    } catch {
      gateStatus.textContent = "";
      pinInput.disabled = false;
      gateError.textContent = "Connection error";
    } finally {
      busy = false;
    }
  }

  pinInput.addEventListener("input", (ev) => {
    if (!ev.isTrusted) {
      pinInput.value = "";
      return;
    }
    const clean = pinInput.value.replace(/\D/g, "").slice(0, 6);
    if (pinInput.value !== clean) pinInput.value = clean;
    if (clean.length === 6) tryAuth(clean);
  });

  function scrambleTo(target) {
    if (scrambleTimer) clearInterval(scrambleTimer);
    let step = 0;
    const total = 12;
    scrambleTimer = setInterval(() => {
      step += 1;
      const locked = Math.floor((step / total) * 6);
      let out = "";
      for (let i = 0; i < 6; i++) {
        out += i < locked ? target[i] : String(Math.floor(Math.random() * 10));
      }
      tokenValue.textContent = out;
      if (step >= total) {
        clearInterval(scrambleTimer);
        scrambleTimer = null;
        tokenValue.textContent = target;
      }
    }, 24);
  }

  function renderHistory() {
    if (!history.length) {
      historyList.innerHTML = `<li class="hist-empty">Enter 6-digit request code to generate token</li>`;
      return;
    }
    historyList.innerHTML = history
      .slice(0, 10)
      .map(
        (item) =>
          `<li class="hist-row"><span class="rq">REQ ${item.req}</span><span class="tk">${item.tok}</span><span class="tm">${item.tm}</span></li>`
      )
      .join("");
  }

  async function requestToken(save) {
    const clean = reqInput.value.replace(/\D/g, "").slice(0, 6);
    if (reqInput.value !== clean) reqInput.value = clean;
    clearReqBtn.classList.toggle("hidden", clean.length === 0);

    if (clean.length !== 6) {
      if (scrambleTimer) clearInterval(scrambleTimer);
      tokenValue.textContent = "------";
      resultBox.classList.remove("ready");
      copyBtn.disabled = true;
      return;
    }

    try {
      const res = await fetch("/api/token", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestCode: clean })
      });
      if (res.status === 401) {
        showGate();
        return;
      }
      const data = await res.json();
      if (res.ok && data.token) {
        resultBox.classList.add("ready");
        copyBtn.disabled = false;
        scrambleTo(data.token);
        if (save && !history.some((x) => x.req === clean)) {
          const nw = new Date();
          const tm = [nw.getHours(), nw.getMinutes(), nw.getSeconds()]
            .map((n) => String(n).padStart(2, "0"))
            .join(":");
          history.unshift({ req: clean, tok: data.token, tm });
          renderHistory();
        }
      }
    } catch {
      tokenValue.textContent = "ERROR";
    }
  }

  reqInput.addEventListener("input", () => requestToken(reqInput.value.replace(/\D/g, "").length === 6));
  reqInput.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") requestToken(true);
  });
  genBtn.addEventListener("click", () => requestToken(true));

  clearReqBtn.addEventListener("click", () => {
    reqInput.value = "";
    requestToken(false);
    reqInput.focus();
  });

  clearHistBtn.addEventListener("click", () => {
    history = [];
    renderHistory();
  });

  lockBtn.addEventListener("click", async () => {
    await fetch("/api/auth", { method: "DELETE", credentials: "same-origin" }).catch(() => {});
    history = [];
    renderHistory();
    reqInput.value = "";
    tokenValue.textContent = "------";
    resultBox.classList.remove("ready");
    copyBtn.disabled = true;
    showGate();
  });

  copyBtn.addEventListener("click", async () => {
    const tok = tokenValue.textContent;
    if (!/^\d{6}$/.test(tok)) return;
    try {
      await navigator.clipboard.writeText(tok);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy Token";
      }, 1200);
    } catch {
      copyBtn.textContent = "Ctrl+C";
    }
  });
})();
