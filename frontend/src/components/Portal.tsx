"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { HOME } from "../lib/roles";
import { staff } from "../lib/staff";
import OtpLogin from "./OtpLogin";
import SignOutButton from "./SignOutButton";

/** Screen gate only: the API enforces roles and scoping on every request. */
export default function Portal({ role, title, children }: { role: string; title: string; children: (me: any, data: any, reload: () => void) => ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<any>(null);
  const [data, setData] = useState<any>({ kpis: {}, items: [] });
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    Promise.all([staff("los/org/me"), staff("los/org/applications")]).then(([user, apps]) => {
      if (user.role !== role) return router.replace(HOME[user.role] ?? "/portal");
      setMe(user);
      setData(apps);
    }, (e) => setError(e.message));
  }, [role, router]);
  useEffect(() => setSignedIn(!!sessionStorage.getItem("snd-staff")), []);
  useEffect(() => { if (signedIn) load(); }, [signedIn, load]);

  if (signedIn === false) return <OtpLogin title={`${title} sign in`} onSignedIn={(r) => (r === role ? setSignedIn(true) : router.push(HOME[r]))} />;
  return (
    <section className="px-4 py-24">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 text-navy">
        <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="m-0 text-3xl">{title}</h1><SignOutButton to="/portal" /></div>
        {error && <p role="alert">{error}</p>}
        {me ? children(me, data, load) : <p>Loading…</p>}
      </div>
    </section>
  );
}
