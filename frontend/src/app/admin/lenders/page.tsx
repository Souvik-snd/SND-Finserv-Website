"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { field, staff } from "../../../lib/staff";

const RULES = ["min_age", "max_age", "min_cibil", "min_vintage_months", "min_turnover", "max_foir", "indicative_multiplier", "indicative_roi"];
const PRODUCTS = ["PL", "UBL", "LAP"];

export default function Lenders() {
  const [list, setList] = useState<any[]>([]);
  const [id, setId] = useState("");
  const [product, setProduct] = useState("PL");
  const [note, setNote] = useState("");
  const load = useCallback(() => staff("admin/lenders").then(setList, (e) => setNote(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const run = (job: Promise<unknown>) => job.then(() => { setNote("Saved"); load(); }, (e) => setNote(e.message));
  const lender = list.find((l) => l.id === id);
  const rules = lender?.policies.find((p: any) => p.product === product)?.rules ?? {};
  const values = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)); };

  return (
    <div className="grid max-w-xl gap-6">
      <p role="status">{note}</p>
      <form className="grid gap-2" onSubmit={(e) => run(staff("admin/lenders", "POST", values(e)))}>
        <h2>Add a lender</h2>
        <input className={field} name="code" placeholder="CODE_IN_CAPITALS" required />
        <input className={field} name="displayName" placeholder="Lender name" required />
        <select className={field} name="integrationMode"><option>PORTAL_RPA</option><option>MANUAL_SFTP</option><option>DIRECT_API</option></select>
        <p>New lenders start inactive. A direct API lender also needs a developer to write its adapter.</p>
        <button className="button button-dark">Add lender</button>
      </form>
      <select className={field} value={id} onChange={(e) => setId(e.target.value)}>
        <option value="">Choose a lender to edit</option>
        {list.map((l) => <option key={l.id} value={l.id}>{l.displayName}{l.isActive ? "" : " (inactive)"}</option>)}
      </select>
      {lender && (
        <>
          <button className="button button-gold" onClick={() => run(staff(`admin/lenders/${id}`, "PATCH", { isActive: !lender.isActive }))}>
            {lender.isActive ? "Deactivate" : "Activate"} {lender.displayName}
          </button>
          <select className={field} value={product} onChange={(e) => setProduct(e.target.value)}>
            {PRODUCTS.map((p) => <option key={p}>{p}</option>)}
          </select>
          <form key={id + product + JSON.stringify(rules)} className="grid gap-2" onSubmit={(e) => {
            const body = Object.fromEntries(Object.entries(values(e)).filter(([, v]) => v !== "").map(([k, v]) => [k, Number(v)]));
            run(staff(`admin/lenders/${id}/policy/${product}`, "PUT", body));
          }}>
            {RULES.map((r) => (
              <label key={r}>{r.replaceAll("_", " ")}<input className={field} name={r} type="number" step="any" defaultValue={rules[r] ?? ""} /></label>
            ))}
            <button className="button button-dark">Save {product} policy</button>
          </form>
          <label>PIN code CSV (columns: pincode,product). Replaces this lender&apos;s list.
            <input type="file" accept=".csv" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) run(staff(`admin/lenders/${id}/pincodes`, "PUT", { csv: await file.text() }));
              e.target.value = "";
            }} />
          </label>
        </>
      )}
    </div>
  );
}
