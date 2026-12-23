"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { field, staff } from "../../../lib/staff";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
type Offer = { id: string; status: string; offerType: string; maxAmount: string | null; roiPct: string | null; lender: { displayName: string } };
const LABEL: Record<string, string> = { QUEUED: "Checking...", IN_PROGRESS: "Checking...", FAILED: "Unavailable", REJECTED: "Not eligible", SELECTED_BY_USER: "Selected" };

export default function Offers() {
  const { appId } = useParams<{ appId: string }>();
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [sort, setSort] = useState("amount");
  const [note, setNote] = useState("");

  useEffect(() => {
    const source = new EventSource(`${API}/api/v1/los/offers/${appId}/stream?key=${window.location.hash.slice(1)}`);
    source.onmessage = (e) => { setOffers(JSON.parse(e.data)); setNote((n) => (n.startsWith("Connection") ? "" : n)); };
    source.onerror = () => setNote("Connection lost. Retrying…");
    return () => source.close();
  }, [appId]);

  const locked = offers?.some((o) => o.status === "SELECTED_BY_USER");
  const sorted = [...(offers ?? [])].sort((a, b) =>
    sort === "amount" ? Number(b.maxAmount ?? 0) - Number(a.maxAmount ?? 0) : Number(a.roiPct ?? 999) - Number(b.roiPct ?? 999));
  const select = (offerId: string) =>
    staff(`los/offers/${appId}/select`, "POST", { offerId, key: window.location.hash.slice(1) })
      .then(() => setNote("Your choice is saved. Our team will contact you."), (e) => setNote(e.message));

  return (
    <section className="px-5 py-12">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="m-0 text-2xl">Your lender matches</h1>
        <select className={field} aria-label="Sort offers" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="amount">Highest loan amount</option>
          <option value="roi">Lowest interest rate</option>
        </select>
        <p role="status">{note || (offers?.length === 0 ? "No matching lender yet. Our team can review your case." : "")}</p>
        {sorted.map((o) => (
          <article key={o.id} className="rounded-xl border border-solid border-line bg-white p-4 text-navy">
            <h2 className="m-0 text-lg">{o.lender.displayName}</h2>
            <p>{LABEL[o.status] ?? (o.offerType === "FIRM_API_OFFER" ? "Pre-Approved Offer" : "Indicative Match")}</p>
            {o.maxAmount && <p>Up to ₹{Number(o.maxAmount).toLocaleString("en-IN")} at {Number(o.roiPct)}% a year</p>}
            {o.status === "OFFER_GENERATED" && !locked && <button className="button button-dark" onClick={() => select(o.id)}>Select this lender</button>}
          </article>
        ))}
        <p className="text-sm">Offers are subject to the lender’s verification and approval.</p>
      </div>
    </section>
  );
}
