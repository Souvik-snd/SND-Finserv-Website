"use client";
import { useEffect, useRef, useState } from "react";
import LeadForm from "./LeadForm";

export default function EligibilityModal() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref && /^[A-Z0-9-]{3,20}$/.test(ref)) localStorage.setItem("snd-ref", ref);
    const show = () => setOpen(true);
    // An open dialog covers everything else, so step aside for the test-mode OTP box.
    const hide = () => setOpen(false);
    window.addEventListener("snd:open-eligibility", show);
    window.addEventListener("snd:mock-debug", hide);
    return () => {
      window.removeEventListener("snd:open-eligibility", show);
      window.removeEventListener("snd:mock-debug", hide);
    };
  }, []);

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-label="Check your loan eligibility" onClose={() => setOpen(false)}
      onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
      className="max-h-[92vh] w-[min(680px,calc(100vw-24px))] overflow-y-auto rounded-2xl border-0 bg-gold-tint p-0 shadow-2xl backdrop:bg-navy/70">
      {open && (
        <div>
          <div className="sticky top-0 z-10 flex justify-end bg-gold-tint p-2">
            <button type="button" aria-label="Close" onClick={() => setOpen(false)}
              className="h-10 w-10 cursor-pointer rounded-full border border-solid border-line bg-white text-2xl leading-none text-navy">×</button>
          </div>
          <LeadForm />
        </div>
      )}
    </dialog>
  );
}
