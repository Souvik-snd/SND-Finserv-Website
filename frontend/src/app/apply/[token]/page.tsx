"use client";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { field, staff } from "../../../lib/staff";

const CONSENT = "I consent to KYC, a soft credit bureau check, bank statement retrieval through an Account Aggregator, GST data retrieval for business loans, and sharing the results with matched lenders.";

export default function Verify() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const otp = new FormData(e.currentTarget).get("otp");
    if (step === 1) { setError(""); setStep(2); return; }
    setStep(3);
    setBusy(true);
    setError("");
    try {
      const deviceId = localStorage.getItem("snd-device") ?? crypto.randomUUID();
      localStorage.setItem("snd-device", deviceId);
      const res = await staff<{ appId: string; key: string }>("los/apply/verify", "POST", { token, otp, acceptDataPullAndSharing: true, deviceId });
      router.push(`/offers/${res.appId}#${res.key}`);
    } catch (err) {
      setError((err as Error).message);
      setStep(1);
      setBusy(false);
    }
  }

  return (
    <section className="px-5 py-12">
      <form onSubmit={submit} className="mx-auto grid max-w-md gap-4">
        <h1 className="m-0 text-2xl">Check your offers</h1>
        <ol className="m-0 grid list-none grid-cols-3 gap-2 p-0 text-center text-xs font-bold">
          {["Enter OTP", "RBI data consent", "Lender match"].map((label, i) => (
            <li key={label} aria-current={step === i + 1 ? "step" : undefined} className={`rounded-lg border-0 border-b-4 border-solid p-2 ${step >= i + 1 ? "border-emerald-600 bg-amber-200" : "border-slate-300 bg-slate-100"}`}>
              {i + 1}. {label}
            </li>
          ))}
        </ol>
        <label hidden={step !== 1}>6-digit OTP
          <input className={field} name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required />
        </label>
        {step > 1 && <label className="flex gap-3 text-sm"><input type="checkbox" required /><span>{CONSENT}</span></label>}
        <button className="button button-gold justify-center" disabled={busy}>{busy ? "Matching lenders…" : step === 1 ? "Continue" : "Agree and verify"}</button>
        <p role="alert">{error}</p>
      </form>
    </section>
  );
}
