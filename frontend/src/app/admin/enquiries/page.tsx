"use client";
import { useEffect, useState } from "react";
import InteractiveDataTable from "../../../components/ui/InteractiveDataTable";
import { staff } from "../../../lib/staff";

export default function Enquiries() {
  const [rows, setRows] = useState<any[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => { staff("admin/enquiries").then(setRows, (e) => setNote(e.message)); }, []);
  return (
    <div className="grid gap-3">
      <p role="status">{note || `${rows.length} latest enquiries`}</p>
      <InteractiveDataTable rows={rows} rowKey={(r) => r.id} columns={[
        { header: "Name", value: (r) => r.name },
        { header: "Phone", value: (r) => r.phone },
        { header: "Email", value: (r) => r.email ?? "" },
        { header: "Loan", value: (r) => r.loanType ?? "" },
        { header: "Message", value: (r) => r.message ?? "", render: (r) => <span className="block max-w-xs whitespace-normal">{r.message}</span> },
        { header: "Received", value: (r) => r.createdAt, render: (r) => new Date(r.createdAt).toLocaleString("en-IN") },
      ]} />
    </div>
  );
}
