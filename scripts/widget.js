(() => {
  const el = (tag, css, text) => Object.assign(document.createElement(tag), { textContent: text || "", style: css });
  const btn = "background:#0b1727;color:#fff;border:0;border-radius:24px;padding:12px 16px;font:600 14px sans-serif;cursor:pointer;text-decoration:none";
  const bar = el("div", "position:fixed;left:16px;bottom:16px;z-index:1001;display:flex;flex-direction:column;align-items:flex-start;gap:8px");
  const apply = el("button", btn + ";background:#e9bd4c;color:#0b1727;box-shadow:0 4px 14px rgba(11,23,39,0.2)", "Check Multi-Lender Eligibility");
  apply.type = "button";

  // --- Instant Zero-Reload Multi-Lender Eligibility Modal ---
  const backdrop = el("div", "display:none;position:fixed;inset:0;z-index:1500;background:rgba(11,23,39,0.65);backdrop-filter:blur(3px);align-items:center;justify-content:center;padding:16px");
  const modal = el("div", "width:min(460px,100%);max-height:92vh;overflow:auto;background:#fff;color:#0b1727;border-radius:16px;padding:24px;box-shadow:0 20px 40px rgba(0,0,0,0.25);font:14px/1.45 sans-serif;position:relative");
  const closeModal = el("button", "position:absolute;top:14px;right:14px;border:0;background:#f1f5f9;color:#0b1727;width:30px;height:30px;border-radius:50%;font:700 18px sans-serif;cursor:pointer", "\u00d7");
  closeModal.type = "button";
  closeModal.setAttribute("aria-label", "Close");

  const modalTitle = el("h3", "margin:0 0 4px;font:700 20px sans-serif;color:#0b1727", "Check Multi-Lender Eligibility");
  const modalSub = el("p", "margin:0 0 16px;color:#475569;font-size:13px", "Compare pre-approved & indicative offers across 25+ Banks & NBFCs in 3 minutes.");
  const leadForm = el("form", "display:flex;flex-direction:column;gap:10px");

  const fieldCss = "width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font:14px sans-serif;color:#0b1727;background:#fff";
  const mkInput = (name, placeholder, attrs = {}) => Object.assign(el("input", fieldCss), { name, placeholder, required: true, ...attrs });
  const mkSelect = (name, opts) => {
    const s = Object.assign(el("select", fieldCss), { name });
    for (const [val, label] of opts) {
      const o = el("option", "", label);
      o.value = val;
      s.append(o);
    }
    return s;
  };

  const CONSENT_TEXT = "I authorize SND Finserv to verify my KYC, soft credit bureau score, and share matched eligibility with partner lenders.";
  const getDeviceId = () => {
    let id = localStorage.getItem("snd_device_id");
    if (!id) {
      id = "web-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("snd_device_id", id);
    }
    return id;
  };

  const fullNameIn = mkInput("fullName", "Full Name (as per PAN)", { minLength: 3, maxLength: 80 });
  const mobileIn = mkInput("mobile", "10-digit Mobile Number", { maxLength: 10, pattern: "[6-9][0-9]{9}" });
  const panIn = mkInput("pan", "PAN Number (e.g. ABCDE1234F)", { maxLength: 10, style: fieldCss + ";text-transform:uppercase" });
  const pincodeIn = mkInput("pincode", "6-digit PIN Code (e.g. 700114)", { maxLength: 6, pattern: "[1-9][0-9]{5}" });
  const productSel = mkSelect("product", [
    ["PL", "Personal Loan (PL)"],
    ["UBL", "Unsecured Business Loan (UBL)"],
    ["LAP", "Loan Against Property (LAP)"],
  ]);
  const amountIn = mkInput("amount", "Requested Loan Amount (\u20b9)", { type: "number", min: 10000, max: 100000000, step: 10000, value: "500000" });

  const consentLabel = el("label", "display:flex;align-items:flex-start;gap:8px;font-size:12px;color:#334155;cursor:pointer;margin-top:2px");
  const consentBox = Object.assign(el("input", "margin-top:3px"), { type: "checkbox", required: true });
  consentLabel.append(consentBox, el("span", "", CONSENT_TEXT));

  const statusMsg = el("div", "display:none;padding:10px 12px;border-radius:8px;font-size:13px");
  const submitBtn = el("button", "margin-top:4px;padding:12px;border:0;border-radius:10px;background:#e9bd4c;color:#0b1727;font:700 15px sans-serif;cursor:pointer", "Get Instant Magic Link & OTP");
  submitBtn.type = "submit";

  leadForm.append(fullNameIn, mobileIn, panIn, pincodeIn, productSel, amountIn, consentLabel, statusMsg, submitBtn);
  modal.append(closeModal, modalTitle, modalSub, leadForm);
  backdrop.append(modal);
  document.body.append(backdrop);

  const openEligibility = () => { backdrop.style.display = "flex"; fullNameIn.focus(); };
  const hideEligibility = () => { backdrop.style.display = "none"; };
  apply.onclick = openEligibility;
  closeModal.onclick = hideEligibility;
  backdrop.onclick = (e) => { if (e.target === backdrop) hideEligibility(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideEligibility(); });

  leadForm.onsubmit = async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = "Checking lender rules...";
    statusMsg.style.display = "none";
    try {
      const payload = {
        fullName: fullNameIn.value.trim(),
        mobile: mobileIn.value.trim(),
        pan: panIn.value.trim().toUpperCase(),
        pincode: pincodeIn.value.trim(),
        product: productSel.value,
        amount: Number(amountIn.value),
        consent: {
          accepted: true,
          version: "1.0",
          text: CONSENT_TEXT,
          deviceId: getDeviceId(),
        },
      };
      const r = await fetch("/api/v1/los/leads/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        const msg = Array.isArray(data.message) ? data.message.join(", ") : data.message;
        throw new Error(msg || "Could not initiate application. Please check inputs.");
      }

      statusMsg.style.display = "block";
      statusMsg.style.background = "#ecfdf5";
      statusMsg.style.color = "#065f46";
      statusMsg.style.border = "1px solid #059669";
      statusMsg.innerHTML = "";
      statusMsg.append(el("strong", "", "Verification link sent! "));
      statusMsg.append(el("span", "", "Check your SMS/WhatsApp (or the top-right Test Mode popup) to verify OTP and view offers."));

      if (data.mockDebug) testPopup(data.mockDebug);
    } catch (err) {
      statusMsg.style.display = "block";
      statusMsg.style.background = "#fef2f2";
      statusMsg.style.color = "#991b1b";
      statusMsg.style.border = "1px solid #ef4444";
      statusMsg.textContent = err.message || "Something went wrong. Please try again.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Get Instant Magic Link & OTP";
    }
  };

  // --- Floating AI Chatbot ("Ask SND") ---
  const panel = el("div", "display:none;width:min(320px,calc(100vw - 32px));background:#fff;color:#0b1727;border:1px solid #e5eaf0;border-radius:12px;padding:12px;font:14px sans-serif;box-shadow:0 10px 25px rgba(0,0,0,0.15)");
  const log = el("div", "max-height:240px;overflow:auto;white-space:pre-wrap");
  const toggle = el("button", btn, "Ask SND");
  const form = el("form", "display:flex;gap:6px;margin-top:8px");
  const input = el("input", "flex:1;min-width:0;padding:8px;font-size:16px;border:1px solid #cbd5e1;border-radius:8px");
  input.maxLength = 500;
  input.setAttribute("aria-label", "Your message");
  form.append(input, el("button", btn, "Send"));
  const session = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const say = (who, text) => { log.append(el("p", "margin:6px 0", who + ": " + text)); log.scrollTop = log.scrollHeight; };
  let popup;
  function testPopup({ otp, magicLink }) {
    popup?.remove();
    popup = el("aside", "position:fixed;top:16px;right:16px;z-index:2000;width:min(340px,calc(100vw - 32px));box-sizing:border-box;background:#fbbf24;color:#020617;border:2px solid #059669;border-radius:12px;padding:16px;font:14px sans-serif;box-shadow:0 12px 28px rgba(0,0,0,0.25)");
    const css = "margin:0 8px 0 0;padding:4px 12px;border:1px solid #059669;border-radius:6px;background:#fff;color:#020617;font:600 14px sans-serif;cursor:pointer;text-decoration:none;display:inline-block";
    const note = el("p", "margin:8px 0 0;font-weight:bold");
    const button = (label, action) => { const b = el("button", css, label); b.type = "button"; b.onclick = action; return b; };
    const copy = (text) => () => navigator.clipboard.writeText(text).then(() => { note.textContent = "Copied!"; }, () => { note.textContent = "Select the text and copy it."; });
    const close = button("\u00d7", () => popup.remove());
    close.style.float = "right";
    close.setAttribute("aria-label", "Dismiss");
    popup.append(close, el("strong", "font-size:12px", "TEST MODE \u2014 OTP & LINK"), el("p", "font:700 30px monospace;letter-spacing:4px;margin:12px 0", otp), button("Copy OTP", copy(otp)));
    if (magicLink) {
      const open = el("a", css, "Open Link");
      open.href = magicLink;
      popup.append(el("p", "word-break:break-all;font-size:12px", magicLink), button("Copy Link", copy(magicLink)), open);
    }
    popup.append(note);
    document.body.append(popup);
  }
  async function send(message) {
    if (message === "Check Multi-Lender Eligibility") {
      openEligibility();
      return;
    }
    say("You", message);
    try {
      const r = await fetch("/api/v1/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, sessionId: session }) });
      if (!r.ok) throw new Error();
      const data = await r.json();
      say("SND", data.reply);
      if (data.mockDebug) testPopup(data.mockDebug);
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

  const addPartnerLink = () => {
    for (const before of [document.querySelector(".desktop-nav .header-cta"), document.querySelector(".mobile-nav")?.lastElementChild]) {
      if (!before || before.parentNode.querySelector('a[href="/dsa/login"]')) continue;
      const link = el("a", "", "Partner / DSA Login");
      link.className = "nav-link";
      link.href = "/dsa/login";
      before.parentNode.insertBefore(link, before);
    }
  };
  new MutationObserver(addPartnerLink).observe(document.body, { childList: true, subtree: true });
  addPartnerLink();

  document.addEventListener("submit", (e) => {
    if (!location.pathname.startsWith("/contact") || bar.contains(e.target) || backdrop.contains(e.target)) return;
    const data = Object.fromEntries(new FormData(e.target));
    fetch("/api/v1/los/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), keepalive: true })
      .then((r) => { if (!r.ok) throw new Error(); })
      .catch(() => alert("Your message was not received. Please call +91 7980732054."));
  }, true);
})();
