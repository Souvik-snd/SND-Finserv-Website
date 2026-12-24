"use client";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import SndModal from "../../../components/ui/SndModal";
import SndTabNav from "../../../components/ui/SndTabNav";
import ToastBanner, { type Toast } from "../../../components/ui/ToastBanner";
import { field, staff } from "../../../lib/staff";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
type Offer = { id: string; status: string; offerType: string; maxAmount: string | null; roiPct: string | null; emiStartingAt: string | null; lender: { displayName: string } };
const PENDING: Record<string, string> = { QUEUED: "Checking...", IN_PROGRESS: "Checking...", FAILED: "Unavailable", REJECTED: "Not eligible", EXPIRED: "Expired", SELECTED_BY_USER: "Selected" };
const rupees = (v: string | null) => (v ? `₹${Number(v).toLocaleString("en-IN")}` : "—");
// Missing values always sort last.
const SORTS: Record<string, (a: Offer, b: Offer) => number> = {
  amount: (a, b) => Number(b.maxAmount ?? 0) - Number(a.maxAmount ?? 0),
  roi: (a, b) => Number(a.roiPct ?? 1e12) - Number(b.roiPct ?? 1e12),
  emi: (a, b) => Number(a.emiStartingAt ?? 1e12) - Number(b.emiStartingAt ?? 1e12),
};

export default function Offers() {
  const { appId } = useParams<{ appId: string }>();
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [view, setView] = useState("all");
  const [sort, setSort] = useState("amount");
  const [chosen, setChosen] = useState<Offer | null>(null);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const source = new EventSource(`${API}/api/v1/los/offers/${appId}/stream?key=${window.location.hash.slice(1)}`);
    source.onmessage = (e) => { setOffers(JSON.parse(e.data)); setOffline(false); };
    source.onerror = () => setOffline(true);
    return () => source.close();
  }, [appId]);

  const locked = offers?.some((o) => o.status === "SELECTED_BY_USER");
  const count = (type: string) => offers?.filter((o) => o.offerType === type).length;
  const shown = (offers ?? []).filter((o) => view === "all" || o.offerType === view).sort(SORTS[sort]);

  async function confirm() {
    if (!chosen) return;
    setBusy(true);
    try {
      await staff(`los/offers/${appId}/select`, "POST", { offerId: chosen.id, key: window.location.hash.slice(1) });
      setToast({ tone: "success", text: `${chosen.lender.displayName} selected. Our team will contact you.` });
    } catch (e) {
      setToast({ tone: "error", text: (e as Error).message });
    }
    setBusy(false);
    setChosen(null);
  }

  return (
    <section className="px-4 py-24">
      <div className="mx-auto grid max-w-5xl gap-4 text-navy">
        <h1 className="m-0 text-3xl">Your lender matches</h1>
        <SndTabNav label="Filter offers" active={view} onChange={setView} tabs={[
          { key: "all", label: "All Matches", count: offers?.length },
          { key: "FIRM_API_OFFER", label: "Pre-Approved API", count: count("FIRM_API_OFFER") },
          { key: "INDICATIVE_BRE_MATCH", label: "Indicative Matches", count: count("INDICATIVE_BRE_MATCH") },
        ]} />
        <select className={field} aria-label="Sort offers" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="amount">Highest amount</option>
          <option value="roi">Lowest interest rate</option>
          <option value="emi">Lowest EMI</option>
        </select>
        <ToastBanner toast={toast} onClose={closeToast} />
        <p role="status" className="m-0">{offline ? "Connection lost. Retrying…" : !offers ? "Loading your matches…" : !shown.length ? "No matches in this view." : ""}</p>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((o) => (
            <article key={o.id} className={`flex flex-col gap-2 rounded-2xl border-2 border-solid bg-white p-4 shadow-sm ${o.status === "SELECTED_BY_USER" ? "border-emerald-600" : "border-slate-200"}`}>
              <h2 className="m-0 text-lg">{o.lender.displayName}</h2>
              <p className="m-0 self-start rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950">
                {PENDING[o.status] ?? (o.offerType === "FIRM_API_OFFER" ? "Pre-Approved Offer" : "Indicative Match")}
              </p>
              <dl className="m-0 grid grid-cols-2 gap-1 text-sm">
                <dt>Amount up to</dt><dd className="m-0 text-right font-bold">{rupees(o.maxAmount)}</dd>
                <dt>Interest a year</dt><dd className="m-0 text-right font-bold">{o.roiPct ? `${Number(o.roiPct)}%` : "—"}</dd>
                <dt>EMI from</dt><dd className="m-0 text-right font-bold">{rupees(o.emiStartingAt)}</dd>
              </dl>
              {o.status === "OFFER_GENERATED" && !locked && <button type="button" className="button button-dark mt-auto justify-center" onClick={() => setChosen(o)}>Select this lender</button>}
            </article>
          ))}
        </div>
        <p className="text-sm">These are not sanctions. Each offer depends on the lender’s verification and approval.</p>
        <SndModal open={!!chosen} title="Confirm your lender" onClose={() => setChosen(null)}>
          <p>You are choosing <strong>{chosen?.lender.displayName}</strong>. You cannot change this here afterwards, and it is not a loan sanction.</p>
          <div className="flex justify-end gap-3">
            <button type="button" className="button button-gold" onClick={() => setChosen(null)}>Go back</button>
            <button type="button" className="button button-dark" disabled={busy} onClick={confirm}>{busy ? "Saving…" : "Confirm"}</button>
          </div>
        </SndModal>
      </div>
    </section>
  );
}
