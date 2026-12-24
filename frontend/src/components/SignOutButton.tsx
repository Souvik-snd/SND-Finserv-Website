"use client";
import { signOut } from "../lib/staff";

export default function SignOutButton({ to }: { to: "/admin" | "/dsa" | "/portal" }) {
  return (
    <button type="button" onClick={() => signOut(to)} className="cursor-pointer rounded-lg border-2 border-solid border-slate-950 bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white">
      Sign out
    </button>
  );
}
