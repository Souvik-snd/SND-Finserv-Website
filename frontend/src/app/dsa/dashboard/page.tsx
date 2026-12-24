"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import FileDrop from "../../../components/ui/FileDrop";
import InteractiveDataTable from "../../../components/ui/InteractiveDataTable";
import SndTabNav from "../../../components/ui/SndTabNav";
import { field, staff } from "../../../lib/staff";

// Order matches the CSV columns. Patterns mirror the API's validation.
const FIELDS = [
  ["fullName", "Full name", ".{3,80}"],
  ["mobile", "Mobile", "[6-9][0-9]{9}"],
  ["pan", "PAN", "[A-Za-z]{5}[0-9]{4}[A-Za-z]"],
  ["pincode", "PIN code", "[1-9][0-9]{5}"],
  ["product", "Product", "PL|UBL|LAP|pl|ubl|lap"],
  ["amount", "Amount", "[1-9][0-9]{4,7}|100000000"],
];
type Lead = Record<string, string>;
const problems = (lead: Lead) => FIELDS.filter(([k, , p]) => !new RegExp(`^(?:${p})$`).test(lead[k] ?? "")).map(([, label]) => label).join(", ");
const money = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const TEMPLATE = `data:text/csv;charset=utf-8,${encodeURIComponent(`${FIELDS.map(([k]) => k).join(",")}\nTest Borrower,9123456780,ABCDE1234F,700114,PL,200000\n`)}`;
const badge = (status: string) =>
  `mr-1 inline-block rounded-full px-2 py-0.5 text-xs font-bold ${status === "SELECTED_BY_USER" || status === "OFFER_GENERATED" ? "bg-emerald-100 text-emerald-800" : status === "REJECTED" || status === "FAILED" ? "bg-red-100 text-red-800" : "bg-amber-200 text-slate-950"}`;

export default function Dashboard() {
  const router = useRouter();
  const [tab, setTab] = useState("overview");
  const [rows, setRows] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState<Lead[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    if (!sessionStorage.getItem("snd-staff")) return router.replace("/dsa");
    staff("los/dsa/applications").then((data) => { setRows(data); setError(""); }, (e) => setError(e.message));
  }, [router]);
  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  async function send(leads: Lead[]) {
    setBusy(true);
    const out: string[] = [];
    for (const [i, lead] of leads.entries()) {
      try {
        await staff("los/dsa/leads", "POST", {
          ...lead, pan: lead.pan.toUpperCase(), product: lead.product.toUpperCase(), amount: Number(lead.amount),
          consent: { accepted: true, version: "dsa-v1", text: "Partner confirms the borrower agreed to be contacted about this loan.", deviceId: "dsa-portal" },
        });
        out.push(`Lead ${i + 1} (${lead.fullName}): OTP and link sent to the borrower`);
      } catch (e) {
        out.push(`Lead ${i + 1} (${lead.fullName}): ${(e as Error).message}`);
      }
      setResults([...out]);
    }
    setBusy(false);
  }
  function single(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    send([Object.fromEntries(FIELDS.map(([k]) => [k, String(new FormData(e.currentTarget).get(k)).trim()]))]);
  }
  async function read(file: File) {
    const lines = (await file.text()).split(/\r?\n/).filter((l) => l.trim() && !/^"?fullname/i.test(l));
    setResults(lines.length > 100 ? ["Upload at most 100 rows at a time."] : []);
    setAgreed(false);
    setPreview(lines.length > 100 ? [] : lines.map((line, n) => {
      const cells = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
      return { row: String(n + 1), ...Object.fromEntries(FIELDS.map(([k], i) => [k, cells.length === FIELDS.length ? cells[i] : ""])) };
    }));
  }

  const offers = rows.flatMap((a) => a.offers.map((o: any) => ({ ...o, name: a.name })));
  const ledger = offers.filter((o) => o.status === "SELECTED_BY_USER");
  const commission = (o: any) => ((o.sanctionedAmount ?? 0) * (o.commissionPct ?? 0)) / 100;
  const total = (list: any[], pick: (o: any) => number) => list.reduce((sum, o) => sum + pick(o), 0);
  const valid = preview.filter((l) => !problems(l));
  const cards = [
    ["Verified leads", String(rows.length)],
    ["Lender selected", String(ledger.length)],
    ["Sanctioned", money(total(ledger, (o) => o.sanctionedAmount ?? 0))],
    ["Commission paid", money(total(ledger.filter((o) => o.paidAt), commission))],
  ];

  return (
    <section className="px-4 py-6">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 text-navy">
        <SndTabNav label="Partner console" active={tab} onChange={(key) => { setTab(key); setResults([]); }} tabs={[
          { key: "overview", label: "Overview & Quick Lead" },
          { key: "bulk", label: "Bulk CSV Upload" },
          { key: "apps", label: "My Applications", count: rows.length },
          { key: "ledger", label: "Commission Ledger", count: ledger.filter((o) => !o.paidAt).length },
        ]} />
        {error && <p role="alert" className="m-0 text-red-700">{error}</p>}

        <div hidden={tab !== "overview"}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-solid border-slate-200 bg-white p-4 shadow-sm">
                <p className="m-0 text-xs font-bold uppercase text-slate-500">{label}</p>
                <p className="m-0 break-words text-2xl font-bold">{value}</p>
              </div>
            ))}
          </div>
          <form onSubmit={single} className="mt-4 grid gap-3 rounded-2xl border border-solid border-slate-200 bg-white p-4 sm:grid-cols-2">
            <h2 className="m-0 sm:col-span-2">Quick lead</h2>
            {FIELDS.map(([k, label, pattern]) => (
              <label key={k} className="text-sm font-bold">{label}
                {k === "product"
                  ? <select className={field} name={k}><option>PL</option><option>UBL</option><option>LAP</option></select>
                  : <input className={field} name={k} pattern={pattern} required />}
              </label>
            ))}
            <label className="text-sm sm:col-span-2"><input type="checkbox" required /> The borrower agreed to be contacted.</label>
            <button className="button button-gold justify-center sm:col-span-2" disabled={busy}>Send to borrower</button>
          </form>
        </div>

        <div hidden={tab !== "bulk"}>
          <div className="grid gap-3">
            <a href={TEMPLATE} download="snd-leads-template.csv">Download sample template</a>
            <FileDrop label="Bulk lead upload (up to 100 rows)" onFile={read} disabled={busy} />
            {preview.length > 0 && (
              <>
                <p className="m-0">{valid.length} of {preview.length} rows are valid. Only valid rows will be sent.</p>
                <InteractiveDataTable rows={preview} rowKey={(l) => l.row} columns={[
                  { header: "Row", value: (l) => Number(l.row) },
                  { header: "Name", value: (l) => l.fullName },
                  { header: "Mobile", value: (l) => l.mobile },
                  { header: "Product", value: (l) => l.product },
                  { header: "Amount", value: (l) => l.amount },
                  { header: "Check", value: (l) => (problems(l) ? `Fix: ${problems(l)}` : "Valid") },
                ]} />
                <label className="text-sm"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> All these borrowers agreed to be contacted.</label>
                <button type="button" className="button button-gold justify-center" disabled={busy || !agreed || !valid.length}
                  onClick={() => { setAgreed(false); setPreview([]); send(valid); }}>Send {valid.length} leads</button>
              </>
            )}
          </div>
        </div>

        <div role="status" className="text-sm">{results.map((r) => <p key={r} className="m-0">{r}</p>)}</div>

        {tab === "apps" && (
          <>
            <p className="m-0 text-sm">A lead appears here after the borrower verifies their link.</p>
            <select className={field} aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {[...new Set(rows.map((a) => a.status as string))].map((s) => <option key={s}>{s}</option>)}
            </select>
            <InteractiveDataTable rows={rows.filter((a) => !status || a.status === status)} rowKey={(a: any) => a.id} columns={[
              { header: "Borrower", value: (a: any) => a.name },
              { header: "Mobile", value: (a: any) => a.mobile },
              { header: "Product", value: (a: any) => a.product },
              { header: "Status", value: (a: any) => a.status, render: (a: any) => <span className={badge(a.status)}>{a.status}</span> },
              { header: "Lenders", value: (a: any) => a.offers.map((o: any) => `${o.lender} ${o.status}`).join(", "),
                render: (a: any) => a.offers.map((o: any) => <span key={o.id} className={badge(o.status)}>{o.lender}: {o.status.replaceAll("_", " ")}</span>) },
            ]} />
          </>
        )}

        {tab === "ledger" && (
          <InteractiveDataTable rows={ledger} rowKey={(o: any) => o.id} columns={[
            { header: "Borrower", value: (o: any) => o.name },
            { header: "Lender", value: (o: any) => o.lender },
            { header: "Sanctioned (₹)", value: (o: any) => o.sanctionedAmount ?? "-" },
            { header: "Commission %", value: (o: any) => o.commissionPct ?? "-" },
            { header: "Commission", value: (o: any) => commission(o), render: (o: any) => money(commission(o)) },
            { header: "Payout", value: (o: any) => (o.paidAt ? "Paid" : "Pending") },
          ]} />
        )}
      </div>
    </section>
  );
}
