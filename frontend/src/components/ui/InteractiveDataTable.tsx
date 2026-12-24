"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";

export type Column<T> = { header: string; value: (row: T) => string | number; render?: (row: T) => ReactNode };
type Props<T> = { rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; searchable?: boolean; onRowClick?: (row: T) => void };

const control = "cursor-pointer rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy disabled:cursor-default disabled:opacity-40";

export default function InteractiveDataTable<T>({ rows, columns, rowKey, searchable = true, onRowClick }: Props<T>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const drag = useRef({ active: false, x: 0, left: 0, moved: false });

  const found = rows.filter((row) => columns.some((c) => String(c.value(row)).toLowerCase().includes(query.toLowerCase())));
  if (sort) {
    const { value } = columns[sort.col];
    found.sort((a, b) => sort.dir * String(value(a)).localeCompare(String(value(b)), "en-IN", { numeric: true }));
  }
  const pages = Math.max(1, Math.ceil(found.length / size));
  const current = Math.min(page, pages - 1);
  const shown = found.slice(current * size, (current + 1) * size);
  const cell = (c: Column<T>, row: T) => c.render?.(row) ?? c.value(row);
  const open = (row: T) => { if (!drag.current.moved) onRowClick?.(row); };

  // Touch screens scroll natively; this adds the same gesture for a mouse.
  const down = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { active: e.pointerType === "mouse", x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active || !e.buttons) return;
    if (Math.abs(e.clientX - d.x) > 5) d.moved = true;
    e.currentTarget.scrollLeft = d.left - (e.clientX - d.x);
  };

  return (
    <div className="grid min-w-0 gap-3 text-navy">
      {searchable && (
        <input className={`${control} cursor-text text-base`} aria-label="Search table" placeholder="Search" value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(0); }} />
      )}
      <div className="hidden max-h-[60vh] cursor-grab overflow-auto rounded-xl border border-solid border-slate-200 bg-white active:cursor-grabbing sm:block" onPointerDown={down} onPointerMove={move}>
        <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
          <thead className="sticky top-0 bg-navy text-white">
            <tr>
              {columns.map((c, i) => (
                <th key={c.header} className="p-0" aria-sort={sort?.col === i ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button type="button" className="w-full cursor-pointer border-0 bg-transparent p-3 text-left font-bold text-white"
                    onClick={() => setSort({ col: i, dir: sort?.col === i && sort.dir === 1 ? -1 : 1 })}>
                    {c.header} {sort?.col === i ? (sort.dir === 1 ? "▲" : "▼") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={rowKey(row)} tabIndex={onRowClick ? 0 : undefined} className={`border-0 border-t border-solid border-slate-200 ${onRowClick ? "cursor-pointer hover:bg-amber-50" : ""}`}
                onClick={() => open(row)} onKeyDown={(e) => { if (e.key === "Enter") onRowClick?.(row); }}>
                {columns.map((c) => <td key={c.header} className="p-3">{cell(c, row)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-2 sm:hidden">
        {shown.map((row) => (
          <article key={rowKey(row)} className="rounded-xl border border-solid border-slate-200 bg-white p-3 text-sm">
            {columns.map((c) => <p key={c.header} className="m-0 break-words"><strong>{c.header}: </strong>{cell(c, row)}</p>)}
            {onRowClick && <button type="button" className={`${control} mt-2`} onClick={() => onRowClick(row)}>View</button>}
          </article>
        ))}
      </div>
      {!found.length && <p className="m-0 text-sm">No records found.</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <select className={control} aria-label="Rows per page" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>
          {[10, 25, 50].map((n) => <option key={n} value={n}>{n} per page</option>)}
        </select>
        <span>Page {current + 1} of {pages} ({found.length})</span>
        <span className="flex gap-2">
          <button type="button" className={control} disabled={!current} onClick={() => setPage(current - 1)}>Previous</button>
          <button type="button" className={control} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
        </span>
      </div>
    </div>
  );
}
