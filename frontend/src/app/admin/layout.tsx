"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import SignOutButton from "../../components/SignOutButton";
import SndTabNav from "../../components/SndTabNav";
import { field, staff } from "../../lib/staff";

/** Screen gate only. The API enforces roles on every admin request. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(false);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(0);
  useEffect(() => {
    if (!signedIn) return;
    // Applications where the borrower picked a lender and the team still has to act.
    const count = () => staff<unknown[]>("los/admin/applications?status=SELECTED").then((rows) => setPending(rows.length), () => undefined);
    count();
    const timer = setInterval(count, 30000);
    return () => clearInterval(timer);
  }, [signedIn]);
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
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <SndTabNav label="Admin console" tabs={[
                { key: "cms", label: "Website Content", href: "/admin/cms" },
                { key: "lenders", label: "Lenders & Rules", href: "/admin/lenders" },
                { key: "applications", label: "Applications", href: "/admin/applications", count: pending },
                { key: "enquiries", label: "Enquiries", href: "/admin/enquiries" },
              ]} />
              <SignOutButton to="/admin" />
            </div>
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
