"use client";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { field, staff } from "../../../lib/staff";

const CONSENT = "I consent to KYC, a soft credit bureau check, bank statement retrieval through an Account Aggregator, GST data retrieval for business loans, and sharing the results with matched lenders.";

export default function Verify() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const otp = new FormData(e.currentTarget).get("otp");
    setBusy(true);
    setError("");
    try {
      const deviceId = localStorage.getItem("snd-device") ?? crypto.randomUUID();
      localStorage.setItem("snd-device", deviceId);
      const res = await staff<{ appId: string; key: string }>("los/apply/verify", "POST", { token, otp, acceptDataPullAndSharing: true, deviceId });
      router.push(`/offers/${res.appId}#${res.key}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <section className="px-5 py-12">
      <form onSubmit={submit} className="mx-auto grid max-w-md gap-4">
        <h1 className="m-0 text-2xl">Verify and check offers</h1>
        <label>6-digit OTP
          <input className={field} name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required />
        </label>
        <label className="flex gap-3 text-sm"><input type="checkbox" required /><span>{CONSENT}</span></label>
        <button className="button button-gold justify-center" disabled={busy}>{busy ? "Fetching your details…" : "Verify and continue"}</button>
        <p role="alert">{error}</p>
      </form>
    </section>
  );
}
