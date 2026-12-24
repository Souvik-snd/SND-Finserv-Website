"use client";
import { useState, type FormEvent } from "react";
import { api } from "../lib/api";

const CONSENT = "I authorise SND Credassure Pvt. Ltd. and Sahitya Credsure Techfin Pvt. Ltd. to contact me by call, SMS and WhatsApp about this loan enquiry and to process these details for it, as described in the Privacy Policy. Credit bureau or bank statement checks need my separate consent.";
const fields = [
  ["fullName", "Full name", ".{3,80}", "Name as on your PAN"],
  ["mobile", "Mobile number", "[6-9][0-9]{9}", "10-digit Indian mobile number"],
  ["pan", "PAN", "[A-Z]{5}[0-9]{4}[A-Z]", "Format: ABCDE1234F"],
  ["pincode", "PIN code", "[1-9][0-9]{5}", "6-digit PIN code"],
];
const box = "mt-1 block w-full rounded-lg border border-solid border-line bg-white p-3 text-base text-navy";

export default function LeadForm() {
  const [state, setState] = useState({ busy: false, message: "" });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true, message: "" });
    try {
      const deviceId = localStorage.getItem("snd-device") ?? crypto.randomUUID();
      localStorage.setItem("snd-device", deviceId);
      const res = await api.initiateLead({
        ...data,
        referralCode: new URLSearchParams(window.location.search).get("ref") ?? localStorage.getItem("snd-ref") ?? undefined,
        amount: Number(data.amount),
        consent: { accepted: true, version: "lead-v1", text: CONSENT, deviceId },
      });
      if (res.redirectUrl) window.location.assign(res.redirectUrl);
      else setState({ busy: false, message: res.message ?? "Check your WhatsApp or SMS for the OTP and secure link." });
    } catch {
      setState({ busy: false, message: "We could not send your request. Please try again, or message us on WhatsApp." });
    }
  }

  return (
    <section id="eligibility" className="bg-gold-tint px-5 py-12">
      <form onSubmit={submit} className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
        <h2 className="m-0 text-2xl text-navy sm:col-span-2">Check your loan eligibility</h2>
        {fields.map(([name, label, pattern, hint]) => (
          <label key={name} className="text-sm font-semibold text-navy">
            {label}
            <input className={box} name={name} pattern={pattern} title={hint} required
              onInput={name === "pan" ? (e) => (e.currentTarget.value = e.currentTarget.value.toUpperCase()) : undefined} />
          </label>
        ))}
        <label className="text-sm font-semibold text-navy">
          Loan product
          <select className={box} name="product" required>
            <option value="PL">Personal loan</option>
            <option value="UBL">Unsecured business loan</option>
            <option value="LAP">Loan against property</option>
          </select>
        </label>
        <label className="text-sm font-semibold text-navy">
          Loan amount (₹)
          <input className={box} name="amount" type="number" min={10000} step={1000} required />
        </label>
        <label className="flex gap-3 text-sm text-navy sm:col-span-2">
          <input type="checkbox" required />
          <span>{CONSENT} <a href="/privacy-policy">Read the Privacy Policy</a></span>
        </label>
        <button className="button button-gold justify-center sm:col-span-2" disabled={state.busy}>
          {state.busy ? "Sending…" : "Send OTP and secure link"}
        </button>
        <p role="status" className="m-0 text-sm text-navy sm:col-span-2">{state.message}</p>
      </form>
    </section>
  );
}
