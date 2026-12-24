"use client";
import { useEffect, useState, type ReactNode } from "react";
import SignOutButton from "../../components/SignOutButton";
import SndTabNav from "../../components/ui/SndTabNav";
import OtpLogin from "../../components/OtpLogin";
import { HOME } from "../../lib/roles";
import { useRouter } from "next/navigation";
import { staff } from "../../lib/staff";

/** Screen gate only. The API enforces roles on every admin request. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const role = sessionStorage.getItem("snd-role");
    if (signedIn && role && HOME[role] !== "/admin") router.replace(HOME[role]);
  }, [signedIn, router]);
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

  return (
    <section className="section-pad">
      <div className="container">
        {signedIn ? (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <SndTabNav label="Admin console" tabs={[
                { key: "org", label: "Agents, Teams & Members", href: "/admin/organization" },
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
          <OtpLogin title="Staff sign in" onSignedIn={(role) => (HOME[role] === "/admin" ? setSignedIn(true) : router.push(HOME[role]))} />
        )}
      </div>
    </section>
  );
}
