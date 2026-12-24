"use client";
import { useState, type FormEvent } from "react";
import Portal from "../../components/Portal";
import { Customers, Ledger } from "../../components/Records";
import { field, staff } from "../../lib/staff";

const INPUTS = [["fullName", "Full name", ".{3,80}"], ["mobile", "Mobile", "[6-9][0-9]{9}"], ["pan", "PAN", "[A-Za-z]{5}[0-9]{4}[A-Za-z]"], ["pincode", "PIN code", "[1-9][0-9]{5}"], ["amount", "Amount", "[1-9][0-9]{4,8}"]];

export default function Member() {
  const [note, setNote] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>, referralCode: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const lead: Record<string, string> = {};
    new FormData(form).forEach((v, k) => { if (k !== "agreed") lead[k] = String(v); });
    try {
      await staff("los/leads/initiate", "POST", {
        ...lead, pan: lead.pan.toUpperCase(), amount: Number(lead.amount), referralCode,
        consent: { accepted: true, version: "partner-v1", text: "Partner confirms the customer agreed to be contacted about this loan.", deviceId: "member-portal" },
      });
      setNote("OTP and link sent to the customer.");
      form.reset();
    } catch (err) {
      setNote((err as Error).message);
    }
  }
  return (
    <Portal role="MEMBER" title="Member Dashboard">
      {(me, data) => {
        const link = `${window.location.origin}/apply?ref=${me.referralCode}`;
        return (
          <>
            <p className="m-0 self-start rounded-full bg-amber-400 px-4 py-1 text-sm font-bold text-slate-950">Team: {me.teamName ?? "-"} · Agent: {me.agentName ?? "-"}</p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="break-all">{link}</span>
              <button type="button" className="button button-gold" onClick={() => navigator.clipboard.writeText(link).then(() => setNote("Copied!"), () => setNote("Copy the link by hand."))}>Copy Referral Link</button>
              <a className="button button-dark" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Check your loan eligibility with SND FINSERV: ${link}`)}`}>Share on WhatsApp</a>
            </div>
            <p role="status" className="m-0">{note}</p>
            <form onSubmit={(e) => submit(e, me.referralCode)} className="grid gap-2 sm:grid-cols-2">
              <h2 className="m-0 sm:col-span-2">Submit Assisted Customer Lead</h2>
              {INPUTS.map(([name, label, pattern]) => <input key={name} className={field} name={name} placeholder={label} aria-label={label} pattern={pattern} required />)}
              <select className={field} name="product" aria-label="Product"><option>PL</option><option>UBL</option><option>LAP</option></select>
              <label className="text-sm sm:col-span-2"><input type="checkbox" name="agreed" required /> The customer agreed to be contacted.</label>
              <button className="button button-gold justify-center sm:col-span-2">Send to customer</button>
            </form>
            <h2 className="m-0">My Customers</h2>
            <Customers items={data.items} />
            <h2 className="m-0">My Commission Earnings</h2>
            <Ledger items={data.items} member />
          </>
        );
      }}
    </Portal>
  );
}
