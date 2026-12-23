"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { field, signOut, staff } from "../../lib/staff";

/** Screen gate only. The API enforces roles on every admin request. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(false);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => setSignedIn(!!sessionStorage.getItem("snd-staff")), []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (!sent) {
        setNote((await staff("auth/otp", "POST", data)).message);
        setSent(true);
      } else {
        sessionStorage.setItem("snd-staff", (await staff("auth/verify", "POST", data)).token);
        setSignedIn(true);
      }
    } catch (err) {
      setNote((err as Error).message);
    }
  }

  return (
    <section className="section-pad">
      <div className="container">
        {signedIn ? (
          <>
            <nav className="mb-6 flex gap-4">
              <Link href="/admin/cms">Website content</Link>
              <Link href="/admin/lenders">Lenders and rules</Link>
              <Link href="/admin/applications">Applications</Link>
              <Link href="/admin/enquiries">Enquiries</Link>
              <button type="button" onClick={() => signOut("/admin")}>Sign out</button>
            </nav>
            {children}
          </>
        ) : (
          <form onSubmit={submit} className="grid max-w-sm gap-3">
            <h1>Staff sign in</h1>
            <input className={field} name="mobile" placeholder="Mobile number" required />
            {sent && <input className={field} name="otp" placeholder="6-digit OTP" required />}
            <button className="button button-dark">{sent ? "Sign in" : "Send OTP"}</button>
            <p role="status">{note}</p>
          </form>
        )}
      </div>
    </section>
  );
}
