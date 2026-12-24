"use client";

export default function EligibilityButton({ label, className = "" }: { label: string; className?: string }) {
  return (
    <button type="button" className={`button button-gold ${className}`} onClick={() => window.dispatchEvent(new Event("snd:open-eligibility"))}>
      {label}
    </button>
  );
}
