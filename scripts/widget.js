(() => {
  const el = (tag, css, text) => Object.assign(document.createElement(tag), { textContent: text || "", style: css });
  const btn = "background:#0b1727;color:#fff;border:0;border-radius:24px;padding:12px 16px;font:600 14px sans-serif;cursor:pointer;text-decoration:none";
  const bar = el("div", "position:fixed;left:16px;bottom:16px;z-index:1001;display:flex;flex-direction:column;align-items:flex-start;gap:8px");
  const apply = el("a", btn + ";background:#e9bd4c;color:#0b1727", "Check Multi-Lender Eligibility");
  apply.href = "/apply";
  const panel = el("div", "display:none;width:min(320px,calc(100vw - 32px));background:#fff;color:#0b1727;border:1px solid #e5eaf0;border-radius:12px;padding:12px;font:14px sans-serif");
  const log = el("div", "max-height:240px;overflow:auto;white-space:pre-wrap");
  const toggle = el("button", btn, "Ask SND");
  const form = el("form", "display:flex;gap:6px;margin-top:8px");
  const input = el("input", "flex:1;min-width:0;padding:8px;font-size:16px");
  input.maxLength = 500;
  input.setAttribute("aria-label", "Your message");
  form.append(input, el("button", btn, "Send"));
  const session = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const say = (who, text) => { log.append(el("p", "margin:6px 0", who + ": " + text)); log.scrollTop = log.scrollHeight; };
  async function send(message) {
    say("You", message);
    try {
      const r = await fetch("/api/v1/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, sessionId: session }) });
      if (!r.ok) throw new Error();
      say("SND", (await r.json()).reply);
    } catch { say("SND", "The assistant is unavailable. Please use WhatsApp or the contact page."); }
  }
  panel.append(el("p", "margin:0 0 8px", "Never share PAN, Aadhaar, passwords or bank details. Enter an OTP only to track your application."), log);
  for (const chip of ["Check Multi-Lender Eligibility", "Documents Required", "Track Application"]) {
    const b = el("button", "margin:2px;padding:4px 8px;border:1px solid #e9bd4c;border-radius:12px;background:#fff;color:#0b1727;cursor:pointer", chip);
    b.onclick = () => send(chip);
    panel.append(b);
  }
  panel.append(form);
  form.onsubmit = (e) => { e.preventDefault(); const m = input.value.trim(); input.value = ""; if (m) send(m); };
  toggle.onclick = () => { panel.style.display = panel.style.display === "none" ? "block" : "none"; };
  bar.append(panel, apply, toggle);
  document.body.append(bar);

  // The old build never sends its contact form, so keep a copy of each submission.
  document.addEventListener("submit", (e) => {
    if (!location.pathname.startsWith("/contact") || bar.contains(e.target)) return;
    const data = Object.fromEntries(new FormData(e.target));
    fetch("/api/v1/los/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), keepalive: true })
      .then((r) => { if (!r.ok) throw new Error(); })
      .catch(() => alert("Your message was not received. Please call +91 7980732054."));
  }, true);
})();
