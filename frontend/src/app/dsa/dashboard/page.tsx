"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import SndTabNav from "../../../components/SndTabNav";
import { field, staff } from "../../../lib/staff";

const KEYS = ["fullName", "mobile", "pan", "pincode", "product", "amount"];
const send = (row: Record<string, string>) =>
  staff("los/dsa/leads", "POST", {
    ...row, pan: row.pan?.toUpperCase(), product: row.product?.toUpperCase(), amount: Number(row.amount),
    consent: { accepted: true, version: "dsa-v1", text: "Partner confirms the borrower agreed to be contacted about this loan.", deviceId: "dsa-portal" },
  });

export default function Dashboard() {
  const router = useRouter();
  const [rows, setRows] = useState<any[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [tab, setTab] = useState("new");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    staff("los/dsa/applications").then(setRows, () => router.replace("/dsa"));
  }, [router]);
  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  async function submit(leads: Record<string, string>[]) {
    setBusy(true);
    const results: string[] = [];
    for (const [i, lead] of leads.entries()) {
      try { await send(lead); results.push(`Row ${i + 1}: OTP and link sent to borrower`); }
      catch (e) { results.push(`Row ${i + 1}: ${(e as Error).message}`); }
    }
    setNotes(results);
    setBusy(false);
  }
  function single(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data: Record<string, string> = {};
    new FormData(e.currentTarget).forEach((v, k) => { if (k !== "agreed") data[k] = String(v); });
    submit([data]);
  }
  async function bulk(file: File) {
    const lines = (await file.text()).split(/\r?\n/).filter((l) => l.trim() && !/^fullname/i.test(l));
    if (lines.length > 100) return setNotes(["Upload at most 100 rows at a time."]);
    if (!window.confirm("Have all these borrowers agreed to be contacted?")) return;
    submit(lines.map((line) => Object.fromEntries(line.split(",").map((v, i) => [KEYS[i], v.trim()]))));
  }
  const ledger = rows.flatMap((a) => a.offers.filter((o: any) => o.status === "SELECTED_BY_USER").map((o: any) => ({ ...o, name: a.name })));

  return (
    <section className="px-5 py-6">
      <div className="mx-auto grid max-w-3xl gap-6 text-navy">
        <SndTabNav label="Partner console" active={tab} onChange={setTab} tabs={[
          { key: "new", label: "Submit New Lead" },
          { key: "bulk", label: "Bulk CSV Upload" },
          { key: "apps", label: "My Applications", count: rows.length },
          { key: "ledger", label: "Commission Ledger", count: ledger.filter((o) => !o.paidAt).length },
        ]} />
        <div hidden={tab !== "new"}>
        <form onSubmit={single} className="grid gap-2">
          <h2>Submit a lead</h2>
          {["fullName", "mobile", "pan", "pincode", "amount"].map((k) => <input key={k} className={field} name={k} placeholder={k} required />)}
          <select className={field} name="product"><option>PL</option><option>UBL</option><option>LAP</option></select>
          <label><input type="checkbox" name="agreed" required /> The borrower agreed to be contacted.</label>
          <button className="button button-dark" disabled={busy}>Send to borrower</button>
        </form>
        </div>
        <div hidden={tab !== "bulk"}>
        <label>Bulk CSV (fullName,mobile,pan,pincode,product,amount)
          <input type="file" accept=".csv" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) bulk(f); e.target.value = ""; }} />
        </label>
        </div>
        <div role="status">{notes.map((n) => <p key={n} className="m-0">{n}</p>)}</div>
        <div hidden={tab !== "apps"}>
          <h2>Lead status</h2>
          <p>A lead appears after the borrower verifies the link.</p>
          {rows.map((a) => (
            <p key={a.id}><strong>{a.name}</strong> {a.mobile} · {a.product} · {a.status}<br />{a.offers.map((o: any) => `${o.lender}: ${o.status}`).join("; ")}</p>
          ))}
        </div>
        <div className="overflow-x-auto" hidden={tab !== "ledger"}>
          <h2>Commission ledger</h2>
          <table className="w-full text-left">
            <thead><tr><th>Borrower</th><th>Lender</th><th>Sanctioned (₹)</th><th>Rate %</th><th>Commission (₹)</th><th>Payout</th></tr></thead>
            <tbody>
              {ledger.map((o) => (
                <tr key={o.id}>
                  <td>{o.name}</td><td>{o.lender}</td><td>{o.sanctionedAmount ?? "-"}</td><td>{o.commissionPct ?? "-"}</td>
                  <td>{o.sanctionedAmount && o.commissionPct != null ? Math.round((o.sanctionedAmount * o.commissionPct) / 100) : "-"}</td>
                  <td>{o.paidAt ? "Paid" : "Pending"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
