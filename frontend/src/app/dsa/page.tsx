"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { field, staff } from "../../lib/staff";

export default function DsaLogin() {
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
      const res = await staff("auth/verify", "POST", data);
      if (res.role !== "DSA") return setNote("This account is not a partner account.");
      sessionStorage.setItem("snd-staff", res.token);
      router.push("/dsa/dashboard");
    } catch (err) {
      setNote((err as Error).message);
    }
  }

  return (
    <section className="px-5 py-12">
      <form onSubmit={submit} className="mx-auto grid max-w-sm gap-3">
        <h1>Partner / DSA sign in</h1>
        <input className={field} name="mobile" placeholder="Mobile number" required />
        {sent && <input className={field} name="otp" placeholder="6-digit OTP" required />}
        <button className="button button-dark">{sent ? "Sign in" : "Send OTP"}</button>
        <p role="status">{note}</p>
      </form>
    </section>
  );
}
