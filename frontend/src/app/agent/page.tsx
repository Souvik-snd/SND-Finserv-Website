"use client";
import Link from "next/link";
import { useState } from "react";
import OrgManager from "../../components/OrgManager";
import Portal from "../../components/Portal";
import { Customers, Kpis, Ledger } from "../../components/Records";
import SndTabNav from "../../components/ui/SndTabNav";
import { money } from "../../lib/roles";

export default function Agent() {
  const [tab, setTab] = useState("overview");
  return (
    <Portal role="DSA" title="Agent Dashboard">
      {(_me, data) => (
        <>
          <SndTabNav label="Agent" active={tab} onChange={setTab} tabs={[
            { key: "overview", label: "Overview & KPIs" }, { key: "teams", label: "Teams & Members" },
            { key: "customers", label: "Agency Customers", count: data.items.length }, { key: "ledger", label: "Commission Ledger" },
          ]} />
          {tab === "overview" && (
            <>
              <Kpis cards={[["Leads", data.kpis.leads ?? 0], ["Lender selected", data.kpis.selected ?? 0], ["Sanctioned", money(data.kpis.sanctionedAmount ?? 0)]]} />
              <Link href="/dsa/dashboard">Submit a lead or bulk upload</Link>
            </>
          )}
          {tab === "teams" && <OrgManager />}
          {tab === "customers" && <Customers items={data.items} />}
          {tab === "ledger" && <Ledger items={data.items} />}
        </>
      )}
    </Portal>
  );
}
