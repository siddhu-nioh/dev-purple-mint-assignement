"use client";
import { useState } from "react";
import { Icon } from "@/frontend/components/Icon";
import { Btn, CloseButton, Overlay } from "@/frontend/components/ui";
import { dateLabel, dateOnly, dateOnlyLabel, dayKey, kindName, start, time } from "@/frontend/format";
import type { Booking, UnavailableDays } from "@/shared/types";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const full: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" };
export const spanLabel = (u: { from: string; to: string }) => {
  const a = dateOnlyLabel(u.from, { month: "short", day: "numeric" });
  return u.from === u.to ? a : u.from.slice(0, 7) === u.to.slice(0, 7) ? `${a}–${Number(u.to.slice(8))}` : `${a} – ${dateOnlyLabel(u.to, { month: "short", day: "numeric" })}`;
};

export function UnavailableDialog({ now, taken, calls, noticeHours, onAdd, onClose }: { now: Date; taken: UnavailableDays[]; calls: Booking[]; noticeHours: number; onAdd: (u: UnavailableDays) => void; onClose: () => void }) {
  const today = dayKey(now);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const first = dateOnly(`${month}-01`);
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const shift = (n: number) => setMonth(iso(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + n, 1))).slice(0, 7));
  const isTaken = (d: string) => taken.some((t) => d >= t.from && d <= t.to);
  const a = from, z = to ?? from;
  const count = a && z ? Math.round((dateOnly(z).getTime() - dateOnly(a).getTime()) / 86_400_000) + 1 : 0;
  const clash = a && z ? calls.filter((c) => { const k = dayKey(start(c)); return k >= a && k <= z; }) : [];
  const inMonth = taken.filter((t) => t.from.slice(0, 7) <= month && t.to.slice(0, 7) >= month);

  const pick = (d: string) => {
    setError("");
    if (!from || to || d < from) { setFrom(d); setTo(null); return; }
    if (taken.some((t) => t.from <= d && t.to >= from)) { setError("Those dates include days that are already unavailable."); return; }
    setTo(d);
  };
  return (
    <Overlay label="Add unavailable days" onClose={onClose} className="mb-auto w-full max-w-[560px] sm:mt-11 rounded-[18px] bg-white p-5 shadow-pop sm:p-7">
      <div className="flex justify-between"><div><h2 className="text-[20px] font-semibold leading-[26px]">Add unavailable days</h2><p className="mt-[3px] text-[13px] leading-[18px] text-muted">Pick the days you’re not available. No one can book you on these days.</p></div><CloseButton onClick={onClose} className="-mr-2 -mt-1" /></div>
      <div className="mt-4 rounded-[14px] border border-line px-3 pb-[14px] pt-[10px] sm:px-4">
        <div className="flex items-center justify-between"><button type="button" aria-label="Previous month" disabled={month <= today.slice(0, 7)} onClick={() => shift(-1)} className="flex size-[30px] items-center justify-center rounded-lg hover:bg-soft disabled:opacity-40"><Icon name="left" size={12} /></button><h3 className="text-[14px] font-semibold" aria-live="polite">{dateOnlyLabel(`${month}-01`, { month: "long", year: "numeric" })}</h3><button type="button" aria-label="Next month" onClick={() => shift(1)} className="flex size-[30px] items-center justify-center rounded-lg hover:bg-soft"><Icon name="right" size={12} /></button></div>
        <div className="mt-[5px] grid grid-cols-7 text-center text-[12px] leading-4 text-muted">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="mt-2 grid grid-cols-7 gap-y-[6px]">
          {Array.from({ length: days }, (_, i) => {
            const d = `${month}-${String(i + 1).padStart(2, "0")}`;
            // Past days, days inside the notice period and days already blocked cannot be picked.
            const off = d < today || dateOnly(d).getTime() < dateOnly(today).getTime() + noticeHours * 3_600_000 || isTaken(d);
            const isEnd = d === a || d === z, mid = !!a && !!z && d > a && d < z;
            return <button key={d} type="button" disabled={off} aria-pressed={isEnd || mid} aria-label={dateOnlyLabel(d, { weekday: "long", month: "long", day: "numeric" })} onClick={() => pick(d)} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined} className={`h-9 text-[13px] ${off ? "text-[#a9a8b0]" : isEnd ? `bg-ink font-semibold text-white ${d === a ? "rounded-l-lg" : ""} ${d === z ? "rounded-r-lg" : ""}` : mid ? "bg-line font-semibold" : "rounded-lg hover:bg-soft"}`}>{i + 1}</button>;
          })}
        </div>
        {inMonth.length > 0 && <p className="mt-[5px] text-[11.500px] leading-4 text-faint">{inMonth.map((t) => `${spanLabel(t)} is already unavailable${t.note ? ` (${t.note})` : ""}`).join(" · ")}</p>}
      </div>
      {error && <p role="alert" className="mt-3 text-[13px] text-danger">{error}</p>}
      <p className="mt-[18px] flex min-h-[37px] items-center gap-2 rounded-[10px] bg-[#f3f2f0] px-[13px] text-[13px] font-semibold"><Icon name="calendar" size={13} />{a && z ? `${dateOnlyLabel(a, full)}${a !== z ? ` – ${dateOnlyLabel(z, full)}` : ""} · ${count} day${count > 1 ? "s" : ""} unavailable` : <span className="font-medium text-muted">Pick a first and a last day</span>}</p>
      <label htmlFor="off-note" className="mt-[18px] block text-[12.500px] font-medium leading-[17px] text-body">Note for yourself (optional)</label>
      <input id="off-note" value={note} maxLength={80} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Travelling" className="mt-[6px] h-10 w-full rounded-[10px] border border-line px-3 text-[14px] text-body outline-none focus:border-ink" />
      {clash.length > 0 && (
        <div className="mt-[18px] rounded-[12px] bg-amber-soft px-4 pb-[15px] pt-[13px]"><p className="flex items-center gap-2 text-[13px] font-semibold leading-[18px] text-amber"><Icon name="warning" size={13} />{clash.length} booked call{clash.length > 1 ? "s fall" : " falls"} on these days</p>
          <ul>{clash.map((c) => <li key={c.id} className="mt-[9px] text-[13px] leading-[18px]"><b className="mr-2 font-semibold">{c.name}</b><span className="text-[12.500px] text-muted">{dateLabel(start(c))} · {time(start(c))} · {kindName(c)}</span></li>)}</ul>
          <p className="mt-[9px] text-[13px] leading-[19px] text-amber">These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p></div>
      )}
      <div className="mt-[18px] flex items-start justify-end gap-[10px]"><Btn look="line" onClick={onClose} className="h-[42px] rounded-[10px] px-[18px] text-[14px]">Cancel</Btn><Btn disabled={!a || !z} onClick={() => a && z && onAdd({ id: `off-${a}-${z}`, from: a, to: z, note: note.trim() })} className="h-10 rounded-[10px] px-[18px] text-[14px] disabled:bg-[#eceae7] disabled:text-[#a5a4ad]">Add unavailable days</Btn></div>
    </Overlay>
  );
}
