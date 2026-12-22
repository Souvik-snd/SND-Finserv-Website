"use client";
import Link from "next/link";
import { loanProducts } from "../../site/shared";

export default function Loans() {
  return (
    <section className="section-pad">
      <div className="container">
        <h1 className="display-heading">Loan products</h1>
        <div className="product-grid">
          {loanProducts.map((p: any) => (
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
