"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Native dialog: focus is trapped and Escape closes it without extra code. */
export default function SndModal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="w-[min(440px,calc(100vw-32px))] rounded-2xl border-0 bg-white p-6 text-navy shadow-2xl backdrop:bg-navy/60">
      <h2 className="m-0 text-xl">{title}</h2>
      {children}
    </dialog>
  );
}
