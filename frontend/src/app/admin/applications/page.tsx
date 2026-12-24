"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import InteractiveDataTable from "../../../components/ui/InteractiveDataTable";
import { field, staff } from "../../../lib/staff";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const STATUSES = ["MATCHED", "SELECTED", "SUBMITTED", "DISBURSED", "REJECTED", "EXPIRED"];

export default function Applications() {
  const [rows, setRows] = useState<any[]>([]);
  const [open, setOpen] = useState<any>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const fail = (e: Error) => setNote(e.message);
  const load = useCallback(() => staff(`los/admin/applications?q=${encodeURIComponent(q)}&status=${status}`).then(setRows, fail), [q, status]);
  useEffect(() => { load(); }, [load]);
  const show = (id: string) => staff(`los/admin/applications/${id}`).then((d) => { setOpen(d); setNote(""); }, fail);

  async function download(format: string) {
    const id = open.summary.applicationId;
    const res = await fetch(`${API}/api/v1/los/admin/applications/${id}/docket?format=${format}`, {
      headers: { Authorization: `Bearer ${sessionStorage.getItem("snd-staff")}` },
    });
    if (!res.ok) return setNote((await res.json().catch(() => ({}))).message ?? "Download failed");
    const url = URL.createObjectURL(await res.blob());
    Object.assign(document.createElement("a"), { href: url, download: `SND_Docket_${id}.zip` }).click();
    URL.revokeObjectURL(url);
  }

  function saveOffer(e: FormEvent<HTMLFormElement>, offerId: string) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (form.has("commissionPct")) {
      staff(`los/admin/commissions/${offerId}`, "PUT", { sanctionedAmount: Number(form.get("sanctionedAmount")), commissionPct: Number(form.get("commissionPct")), paid: form.has("paid"), ...(form.get("memberShareAmount") ? { memberShareAmount: Number(form.get("memberShareAmount")) } : {}) })
        .then((r) => setNote(r.saved ? "Commission saved" : "Not a partner lead"), fail);
      return;
    }
    const data = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== "").map(([k, v]) => [k, k === "status" ? v : Number(v)]));
    const id = open.summary.applicationId;
    staff(`los/admin/applications/${id}/offers/${offerId}`, "PATCH", data).then(() => show(id), fail);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <input className={field} placeholder="Search name or mobile" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <p role="status">{note}</p>
      <InteractiveDataTable rows={rows} rowKey={(r: any) => r.id} searchable={false} onRowClick={(r: any) => show(r.id)} columns={[
        { header: "Borrower", value: (r: any) => r.profile.user.fullName },
        { header: "Mobile", value: (r: any) => r.profile.user.mobile },
        { header: "Product", value: (r: any) => r.product },
        { header: "Amount (₹)", value: (r: any) => Number(r.requestedAmount), render: (r: any) => Number(r.requestedAmount).toLocaleString("en-IN") },
        { header: "Status", value: (r: any) => r.status },
        { header: "Created", value: (r: any) => r.createdAt, render: (r: any) => new Date(r.createdAt).toLocaleDateString("en-IN") },
      ]} />
      {open && (
        <section className="grid gap-3 rounded-xl border border-solid border-line bg-white p-4 text-navy">
          <h2>{open.summary.applicantName} ({open.status})</h2>
          <dl>{Object.entries(open.summary).map(([k, v]) => <div key={k} className="flex gap-2"><dt>{k}:</dt><dd className="m-0">{String(v ?? "-")}</dd></div>)}</dl>
          <button type="button" className="button button-dark" onClick={() => download("json")}>Download 3-File Digital Docket (.ZIP)</button>
          <button type="button" onClick={() => download("csv")}>Download with CSV profile</button>
          <h3>Lender offers</h3>
          {open.offers.map((o: any) => (
            <form key={o.id + o.updatedAt} className="grid gap-2" onSubmit={(e) => saveOffer(e, o.id)}>
              <strong>{o.lender.displayName}: {o.status}</strong>
              {o.status === "SELECTED_BY_USER" && (
                <>
                  <input className={field} name="sanctionedAmount" type="number" placeholder="Sanctioned amount" defaultValue={o.sanctionedAmount ?? ""} required />
                  <input className={field} name="commissionPct" type="number" step="0.01" placeholder="DSA commission %" defaultValue={o.commissionPct ?? ""} required />
                  <input className={field} name="memberShareAmount" type="number" placeholder="Member share (₹)" defaultValue={o.memberShareAmount ?? ""} />
                  <label><input type="checkbox" name="paid" defaultChecked={!!o.payoutPaidAt} /> Commission paid</label>
                  <button className="button button-gold">Save commission (DSA leads only)</button>
                </>
              )}
              {o.lender.integrationMode !== "DIRECT_API" && o.status !== "SELECTED_BY_USER" && (
                <>
                  <select className={field} name="status" defaultValue={o.status}><option>IN_PROGRESS</option><option>OFFER_GENERATED</option><option>REJECTED</option></select>
                  <input className={field} name="maxAmount" type="number" placeholder="Sanction amount" defaultValue={o.maxAmount ?? ""} />
                  <input className={field} name="roiPct" type="number" step="0.01" placeholder="Interest rate %" defaultValue={o.roiPct ?? ""} />
                  <button className="button button-gold">Save lender status</button>
                </>
              )}
            </form>
          ))}
          <h3>Consent log</h3>
          {open.consents.map((c: any) => (
            <p key={c.id} className="m-0 text-sm">{c.purpose} · version {c.consentVersion} · IP {c.ipAddress} · device {c.deviceId} · OTP {new Date(c.otpVerifiedAt).toLocaleString("en-IN")}{c.revokedAt ? " · revoked" : ""}</p>
          ))}
        </section>
      )}
    </div>
  );
}
