"use client";
import { useState, type FormEvent } from "react";
import { field, staff } from "../../../lib/staff";
import { company, loanProducts } from "../../../site/shared";

export default function Cms() {
  const [note, setNote] = useState("");
  const [slug, setSlug] = useState<string>(loanProducts[0].slug);
  const product: any = loanProducts.find((p: any) => p.slug === slug);

  const save = (path: string) => (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = Object.fromEntries(new FormData(e.currentTarget));
    staff(`admin/content/${path}`, "PUT", { value })
      .then(() => setNote("Saved. Reload the site to see it."), (err) => setNote(err.message));
  };
  const input = (name: string, value: string) => (
    <label key={name}>{name}<input className={field} name={name} defaultValue={value} required /></label>
  );

  return (
    <div className="grid max-w-xl gap-8">
      <p role="status">{note}</p>
      <form onSubmit={save("company")} className="grid gap-3">
        <h2>Contact details</h2>
        {input("phone", company.phone)}
        {input("email", company.email)}
        <button className="button button-dark">Save contact details</button>
      </form>
      <form key={slug} onSubmit={save(`loan-product/${slug}`)} className="grid gap-3">
        <h2>Loan product</h2>
        <select className={field} value={slug} onChange={(e) => setSlug(e.target.value)}>
          {loanProducts.map((p: any) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
        {["name", "amount", "roi", "description"].map((k) => input(k, product[k]))}
        <button className="button button-dark">Save loan product</button>
      </form>
    </div>
  );
}
