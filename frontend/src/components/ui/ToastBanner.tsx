"use client";
import { useEffect } from "react";

export type Toast = { text: string; tone: "success" | "error" } | null;

export default function ToastBanner({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  useEffect(() => {
    if (toast?.tone !== "success") return;
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);
  if (!toast) return null;
  const tone = toast.tone === "success" ? "border-emerald-600 bg-emerald-50" : "border-red-600 bg-red-50";
  return (
    <div role={toast.tone === "error" ? "alert" : "status"} className={`flex items-center justify-between gap-3 rounded-xl border-2 border-solid p-3 text-slate-950 ${tone}`}>
      <span>{toast.text}</span>
      <button type="button" aria-label="Dismiss" className="cursor-pointer border-0 bg-transparent text-xl" onClick={onClose}>×</button>
    </div>
  );
}
