"use client";
import { Home } from "../site/Home";

export default function LandingPage() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md">
          <img
            src="/images/snd-hero-banner.png"
            alt="SND Finserv — Digital Lending, Faster Access to Growth"
            className="block h-auto w-full object-cover"
          />
        </div>
      </section>
      <Home />
    </>
  );
}
