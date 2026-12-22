"use client";
import type { ReactNode } from "react";
import { dateOnlyLabel } from "@/frontend/format";

export const card = "rounded-[14px] border border-line bg-white";
export const field = "w-full rounded-[10px] border border-line bg-white px-3 text-[14px] outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25";
export const shortDate = (d: string) => dateOnlyLabel(d, { month: "short", day: "numeric" });
export const dayDate = (d: string) => dateOnlyLabel(d, { weekday: "short", month: "short", day: "numeric" });

export function Page({ title, sub, action, children }: { title: string; sub: string; action?: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-16 pt-8 lg:pl-[34px] lg:pr-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="flex flex-wrap items-center gap-3 text-[24px] font-semibold leading-8">{title}<span className="rounded-full bg-soft px-[10px] text-[12px] font-medium leading-6 text-muted">Sample data</span></h1><p className="mt-1 text-[14px] leading-5 text-muted">{sub}</p></div>
        {action}
      </div>
      {children}
    </main>
  );
}
export const Stat = ({ label, value, note }: { label: string; value: string; note: string }) => (
  <div className={`${card} p-4 sm:p-5`}><p className="text-[13px] leading-4 text-muted">{label}</p><p className="mt-[6px] text-[24px] font-semibold leading-7 tracking-[-0.02em]">{value}</p><p className="mt-1 text-[12px] leading-4 text-muted">{note}</p></div>
);
export function Tabs<T extends string>({ label, items, value, onChange }: { label: string; items: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return <div role="group" aria-label={label} className="inline-flex rounded-[10px] bg-soft p-1 text-[13px] font-medium">{items.map(([id, t]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className={`h-9 rounded-lg px-4 ${value === id ? "bg-white shadow-card" : "text-muted hover:text-ink"}`}>{t}</button>)}</div>;
}
export const Switch = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-brand" : "bg-[#85848c]"}`}><span className={`absolute left-[3px] top-[3px] size-[18px] rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} /></button>
);
export const Face = ({ name, photo, size = 40 }: { name: string; photo?: string; size?: number }) => photo
  ? <img src={photo} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  : <span className="flex shrink-0 items-center justify-center rounded-full bg-beige text-[14px] font-semibold text-body" style={{ width: size, height: size }} aria-hidden="true">{name[0]}</span>;
export const Empty = ({ title, text }: { title: string; text: string }) => <div className={`${card} px-6 py-14 text-center`}><p className="text-[15px] font-semibold">{title}</p><p className="mt-1 text-[14px] text-muted">{text}</p></div>;
