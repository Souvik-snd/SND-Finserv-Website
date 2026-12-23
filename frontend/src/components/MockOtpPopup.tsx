"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MockDebug } from "../lib/mockDebug";

const button = "cursor-pointer rounded-md border border-solid border-emerald-600 bg-white px-3 py-1 text-sm font-semibold text-slate-950 no-underline";

export default function MockOtpPopup() {
  const [data, setData] = useState<MockDebug | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const show = (e: Event) => { setData((e as CustomEvent<MockDebug>).detail); setStatus(""); };
    window.addEventListener("snd:mock-debug", show);
    return () => window.removeEventListener("snd:mock-debug", show);
  }, []);

  if (!data) return null;
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(() => setStatus("Copied!"), () => setStatus("Select the text and copy it."));

  return (
    <aside className="fixed right-4 top-4 z-[2000] w-[min(340px,calc(100vw-32px))] rounded-xl border-2 border-solid border-emerald-600 bg-amber-400 p-4 text-slate-950 shadow-2xl">
      <div className="flex items-center justify-between">
        <strong className="text-xs">TEST MODE — OTP &amp; LINK</strong>
        <button type="button" aria-label="Dismiss" className={button} onClick={() => setData(null)}>×</button>
      </div>
      <p className="my-3 font-mono text-3xl font-bold tracking-widest">{data.otp}</p>
      <button type="button" className={button} onClick={() => copy(data.otp)}>Copy OTP</button>
      {data.magicLink && (
        <>
          <p className="my-3 break-all text-xs">{data.magicLink}</p>
          <div className="flex gap-2">
            <button type="button" className={button} onClick={() => copy(data.magicLink!)}>Copy Link</button>
            <Link className={button} href={new URL(data.magicLink).pathname} onClick={() => setData(null)}>Open Link</Link>
          </div>
        </>
      )}
      <p role="status" className="mb-0 mt-2 text-sm font-bold">{status}</p>
    </aside>
  );
}
