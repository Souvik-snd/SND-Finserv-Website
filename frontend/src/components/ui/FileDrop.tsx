"use client";
import { useState } from "react";

export default function FileDrop({ label, onFile, disabled }: { label: string; onFile: (file: File) => void; disabled?: boolean }) {
  const [over, setOver] = useState(false);
  const take = (file?: File) => { if (file && !disabled) onFile(file); };
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
      className={`grid cursor-pointer place-items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center text-sm text-navy ${over ? "border-emerald-600 bg-emerald-50" : "border-amber-400 bg-amber-50"}`}
    >
      <strong>{label}</strong>
      <span>Drop a CSV file here, or tap to choose one</span>
      <input type="file" accept=".csv" disabled={disabled} className="max-w-full"
        onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
    </label>
  );
}
