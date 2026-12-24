"use client";
import { money } from "../lib/roles";
import InteractiveDataTable from "./ui/InteractiveDataTable";

export function Kpis({ cards }: { cards: [string, string | number][] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(([label, value]) => (
        <div key={label} className="rounded-2xl border border-solid border-slate-200 bg-white p-4">
          <p className="m-0 text-xs font-bold uppercase text-slate-500">{label}</p>
          <p className="m-0 break-words text-2xl font-bold">{value}</p>
        </div>
      ))}
    </div>
  );
}
export function Customers({ items, onSelect }: { items: any[]; onSelect?: (a: any) => void }) {
  return (
    <InteractiveDataTable rows={items} rowKey={(a) => a.id} onRowClick={onSelect} columns={[
      { header: "Customer", value: (a) => a.name },
      { header: "Mobile", value: (a) => a.mobile },
      { header: "Product", value: (a) => a.product },
      { header: "Stage", value: (a) => a.status },
      { header: "Lenders", value: (a) => a.offers.map((o: any) => `${o.lender}: ${o.status}`).join(", ") },
    ]} />
  );
}
export function Ledger({ items, member }: { items: any[]; member?: boolean }) {
  const rows = items.flatMap((a) => a.offers.map((o: any, i: number) => ({ ...o, id: `${a.id}-${i}`, name: a.name }))).filter((o) => o.status === "SELECTED_BY_USER");
  const total = (o: any) => (o.sanctionedAmount * (o.commissionPct ?? 0)) / 100;
  return (
    <InteractiveDataTable rows={rows} rowKey={(o) => o.id} columns={[
      { header: "Customer", value: (o) => o.name },
      { header: "Lender", value: (o) => o.lender },
      { header: "Sanctioned", value: (o) => o.sanctionedAmount, render: (o) => money(o.sanctionedAmount) },
      ...(member ? [] : [{ header: "Total commission", value: total, render: (o: any) => money(total(o)) }]),
      { header: member ? "My earning" : "Member share", value: (o) => o.memberShareAmount, render: (o) => money(o.memberShareAmount) },
      { header: "Payout", value: (o) => (o.paidAt ? "Paid" : "Pending") },
    ]} />
  );
}
