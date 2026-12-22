"use client";
import { useEffect, type ReactNode } from "react";
import { useCms } from "../lib/useCms";
import { Slot } from "../site/compat";
import { Layout } from "../site/shared";
import ChatWidget from "./ChatWidget";

export default function Site({ children }: { children: ReactNode }) {
  const version = useCms();
  useEffect(() => {
    if (version) document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
  }, [version]);
  return (
    <Slot.Provider value={children}>
      <Layout key={version} />
      <ChatWidget />
    </Slot.Provider>
  );
}
