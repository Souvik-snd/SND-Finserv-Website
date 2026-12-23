"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import SignOutButton from "../../components/SignOutButton";

export default function DsaLayout({ children }: { children: ReactNode }) {
  const inConsole = usePathname().startsWith("/dsa/dashboard");
  return (
    <div className={inConsole ? "pt-24" : ""}>
      {inConsole && (
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-4 text-navy">
          <h1 className="m-0 text-2xl">Partner Console</h1>
          <SignOutButton to="/dsa" />
        </div>
      )}
      {children}
    </div>
  );
}
