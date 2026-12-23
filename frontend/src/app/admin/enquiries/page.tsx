"use client";
import { useEffect, useState } from "react";
import { staff } from "../../../lib/staff";

export default function Enquiries() {
  const [rows, setRows] = useState<any[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => { staff("admin/enquiries").then(setRows, (e) => setNote(e.message)); }, []);
  return (
    <div className="grid gap-3">
      <p role="status">{note || `${rows.length} latest enquiries`}</p>
      {rows.map((r) => (
        <article key={r.id} className="rounded-xl border border-solid border-line bg-white p-3 text-navy">
          <strong>{r.name}</strong> · {r.phone} · {r.email} · {r.loanType}
          <p>{r.message}</p>
          <small>{new Date(r.createdAt).toLocaleString("en-IN")}</small>
        </article>
      ))}
    </div>
  );
}
