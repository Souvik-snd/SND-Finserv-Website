"use client";
import { useRef, useState } from "react";
import { api } from "../lib/api";

const CHIPS = ["Check Multi-Lender Eligibility", "Documents Required", "Track Application"];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [log, setLog] = useState<{ me: boolean; text: string }[]>([]);
  const session = useRef("");

  async function send(message: string) {
    if (!message.trim() || busy) return;
    session.current ||= crypto.randomUUID();
    setLog((l) => [...l, { me: true, text: message }]);
    setText("");
    setBusy(true);
    const reply = await api.chat(message, session.current).then((r) => r.reply)
      .catch(() => "The assistant is unavailable right now. Please use WhatsApp or the contact page.");
    setLog((l) => [...l, { me: false, text: reply }]);
    setBusy(false);
  }

  return (
    <div className="fixed bottom-4 left-4 z-[1001]">
      {open && (
        <div role="dialog" aria-label="SND assistant" className="mb-3 w-[min(340px,calc(100vw-32px))] rounded-xl border border-solid border-line bg-white p-3 text-sm text-navy shadow-xl">
          <div aria-live="polite" className="max-h-72 overflow-y-auto">
            <p>Ask about loans or documents. Never share PAN, Aadhaar, passwords or bank details. Enter an OTP only to track your application.</p>
            {log.map((m, i) => (
              <p key={i} className={`rounded-lg p-2 ${m.me ? "ml-8 bg-gold-tint" : "mr-8 bg-mist"}`}>{m.text}</p>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {CHIPS.map((c) => (
              <button key={c} type="button" onClick={() => send(c)} className="cursor-pointer rounded-full border border-solid border-gold bg-white px-3 py-1 text-xs text-navy">{c}</button>
            ))}
          </div>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <input aria-label="Your message" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} className="min-w-0 flex-1 rounded-lg border border-solid border-line p-2 text-base" />
            <button className="button button-dark" disabled={busy}>Send</button>
          </form>
        </div>
      )}
      <button type="button" className="button button-dark" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Close chat" : "Ask SND"}
      </button>
    </div>
  );
}
