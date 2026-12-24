"use client";
import Link from "next/link";
import { useState } from "react";
import SndTabNav from "../../components/ui/SndTabNav";
import { loanProducts } from "../../site/shared";

const SECURED = ["home-loan", "lap"];

export default function Loans() {
  const [view, setView] = useState("all");
  const shown = loanProducts.filter((p: any) => view === "all" || SECURED.includes(p.slug) === (view === "secured"));
  return (
    <section className="section-pad">
      <div className="container">
        <h1 className="display-heading">Loan products</h1>
        <SndTabNav label="Loan categories" active={view} onChange={setView} tabs={[
          { key: "all", label: "All Loans" },
          { key: "unsecured", label: "Personal & Business" },
          { key: "secured", label: "Property Backed" },
        ]} />
        <div className="product-grid">
          {shown.map((p: any) => (
            <article key={p.slug} className="product-card">
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <Link href={`/loans/${p.slug}`} className="text-link">View {p.shortName}</Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
