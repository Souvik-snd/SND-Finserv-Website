"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { HOME } from "../lib/roles";
import { field, staff } from "../lib/staff";

export default function OtpLogin({ title, onSignedIn }: { title: string; onSignedIn?: (role: string) => void }) {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (!sent) {
        setNote((await staff("auth/otp", "POST", data)).message);
        setSent(true);
        return;
      }
      const { token, role } = await staff("auth/verify", "POST", data);
      sessionStorage.setItem("snd-staff", token);
      sessionStorage.setItem("snd-role", role);
      if (onSignedIn) onSignedIn(role);
      else router.push(HOME[role] ?? "/customer");
    } catch (err) {
      setNote((err as Error).message);
    }
  }
  return (
    <section className="px-4 py-24">
      <form onSubmit={submit} className="mx-auto grid max-w-sm gap-4 rounded-2xl border border-solid border-slate-200 bg-white p-6 text-navy shadow-lg">
        <h1 className="m-0 text-2xl">{title}</h1>
        <label>Mobile number<input className={field} name="mobile" inputMode="numeric" pattern="[6-9][0-9]{9}" required /></label>
        {sent && <label>6-digit OTP<input className={field} name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required /></label>}
        <button className="button button-gold justify-center">{sent ? "Sign in" : "Send OTP"}</button>
        <p role="status" className="m-0">{note}</p>
      </form>
    </section>
  );
}
