"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function SignupAlias() {
  const router = useRouter();
  useEffect(() => { router.replace("/apply"); }, [router]);
  return null;
}
