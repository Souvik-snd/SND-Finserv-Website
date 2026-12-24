"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type SndTab = { key: string; label: string; href?: string; count?: number };
type Props = { tabs: SndTab[]; label: string; active?: string; onChange?: (key: string) => void };

const base = "inline-flex shrink-0 whitespace-nowrap cursor-pointer items-center gap-2 rounded-lg border border-solid px-4 py-2 text-sm no-underline transition-all duration-150";
const idle = "border-amber-300/80 bg-amber-200/80 font-semibold text-slate-950 hover:-translate-y-0.5 hover:border-amber-400 hover:bg-amber-300 hover:shadow-sm";
const on = "border-amber-400 bg-amber-400 font-bold text-slate-950 shadow-md ring-2 ring-emerald-600";

export default function SndTabNav({ tabs, label, active, onChange }: Props) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="flex gap-1.5 overflow-x-auto sm:flex-wrap rounded-xl border border-solid border-slate-200 bg-slate-100/90 p-1.5 shadow-inner">
      {tabs.map((tab) => {
        const selected = tab.href ? path === tab.href || path.startsWith(`${tab.href}/`) : active === tab.key;
        const body = (
          <>
            {selected && <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-emerald-600" />}
            {tab.label}
            {!!tab.count && <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs text-white">{tab.count}</span>}
          </>
        );
        const className = `${base} ${selected ? on : idle}`;
        return tab.href ? (
          <Link key={tab.key} href={tab.href} aria-current={selected ? "page" : undefined} className={className}>{body}</Link>
        ) : (
          <button key={tab.key} type="button" aria-pressed={selected} onClick={() => onChange?.(tab.key)} className={className}>{body}</button>
        );
      })}
    </nav>
  );
}
