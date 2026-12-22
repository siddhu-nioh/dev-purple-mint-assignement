"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/frontend/components/Icon";
import { Menu, type Option } from "@/frontend/components/Menu";
import { Btn } from "@/frontend/components/ui";
import { clockText, rangeText } from "@/frontend/format";
import type { DayHours, TimeRange } from "@/shared/types";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STEP = 30;
const same = (a: DayHours, b: DayHours) => a.enabled && b.enabled && JSON.stringify(a.ranges) === JSON.stringify(b.ranges);
const andList = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

/** Checkbox drawn like the design, with a real input underneath. */
export function Check({ checked, onChange, label, size = 20, disabled }: { checked: boolean; onChange: () => void; label: string; size?: number; disabled?: boolean }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} aria-label={label} className="peer absolute inset-0 z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed" />
      <span className={`flex size-full items-center justify-center rounded-md border peer-focus-visible:ring-2 peer-focus-visible:ring-brand ${disabled ? "border-line bg-[#f3f2f0] text-[#c9c7d0]" : checked ? "border-ink bg-ink text-white" : "border-[1.500px] border-[#d5d3db] bg-white"}`}>{checked && <Icon name="check" size={size * 0.6} />}</span>
    </span>
  );
}

function SlotEditor({ others, value, isNew, onSave, onClose, onRemove }: { others: TimeRange[]; value: TimeRange; isNew: boolean; onSave: (r: TimeRange) => void; onClose: () => void; onRemove: () => void }) {
  const [r, setR] = useState(value);
  const used = (t: number) => others.some((o) => t >= o.start && t <= o.end);
  // The latest end time before the next slot begins.
  const limit = (s: number) => Math.min(1440, ...others.filter((o) => o.start > s).map((o) => o.start));
  const starts: Option[] = Array.from({ length: 1440 / STEP }, (_, i) => i * STEP).map((t) => ({ value: String(t), label: clockText(t), disabled: used(t), hint: used(t) ? "In use" : undefined }));
  const ends: Option[] = [];
  for (let t = r.start + STEP; t <= limit(r.start); t += STEP) ends.push({ value: String(t), label: clockText(t) });
  const box = "flex h-[33px] items-center gap-2 rounded-lg border border-line bg-white px-[11px] text-[13px] font-medium [&.is-open]:border-ink [&.is-open]:ring-1 [&.is-open]:ring-ink";
  return (
    <div role="group" aria-label="Edit time slot" className="flex w-fit flex-wrap items-center gap-[7px] rounded-[10px] bg-[#f3f2f0] px-[6px] py-[5px]">
      <Menu label="Start time" startOpen={isNew} value={String(r.start)} options={starts} footer="Times already in your hours are greyed out." menuClass="left-0 top-[63px] w-[190px]" className={box} onChange={(v) => { const s = Number(v); setR({ start: s, end: r.end > s && r.end <= limit(s) ? r.end : Math.min(s + 60, limit(s)) }); }} />
      <span className="text-[13px] text-muted">–</span>
      <Menu label="End time" value={String(r.end)} options={ends} menuClass="left-0 top-[63px] w-[190px]" className={box} onChange={(v) => setR({ ...r, end: Number(v) })} />
      <button type="button" onClick={() => onSave(r)} aria-label="Save time slot" className="flex size-[29px] items-center justify-center rounded-lg bg-ink text-white"><Icon name="check" size={14} /></button>
      <button type="button" onClick={onClose} aria-label="Cancel" className="flex size-[29px] items-center justify-center rounded-lg border border-line text-body"><Icon name="close" size={11} /></button>
      {!isNew && <button type="button" onClick={onRemove} className="px-1 text-[12.500px] font-medium text-danger">Remove</button>}
    </div>
  );
}

function CopyPopover({ week, from, onCopy, onClose }: { week: DayHours[]; from: number; onCopy: (days: number[]) => void; onClose: () => void }) {
  const src = week[from];
  const equal = DAYS.map((_, i) => i !== from && same(src, week[i]));
  const matches = DAYS.map((d) => d.slice(0, 3)).filter((_, i) => equal[i]);
  const [picked, setPicked] = useState<number[]>(() => {
    const work = [0, 1, 2, 3, 4].filter((i) => i !== from && !equal[i] && week[i].enabled);
    return work.length ? work : [5].filter((i) => i !== from && !equal[i] && week[i].enabled);
  });
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    const out = (e: MouseEvent) => { const t = e.target as HTMLElement; if (!box.current?.contains(t) && !t.closest("[data-copy]")) onClose(); };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [onClose]);
  return (
    <div ref={box} tabIndex={-1} role="dialog" aria-label={`Copy ${DAYS[from]}’s hours`} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} className="animate-pop absolute right-0 top-[86px] z-30 w-[280px] max-w-[calc(100vw-40px)] rounded-xl border border-line bg-white px-4 pb-4 pt-[15px] shadow-pop outline-none">
      <h3 className="text-[14px] font-semibold leading-5">Copy {DAYS[from]}’s hours to</h3>
      <p className="mt-[8px] text-[12.500px] leading-[17px] text-muted">{src.ranges.map(rangeText).join(", ")}</p>
      {matches.length > 0 && <p className="mt-[9px] rounded-lg bg-[#f3f2f0] px-[10px] py-2 text-[12px] leading-4 text-body">{andList(matches)} already {matches.length === 1 ? "has" : "have"} these hours — nothing to copy there.</p>}
      <ul className="mt-1">{DAYS.map((d, i) => i !== from && (
        <li key={d}><label className={`flex h-9 cursor-pointer items-center gap-[10px] text-[13px] ${equal[i] ? "text-faint" : "text-body"}`}><Check size={18} label={d} disabled={equal[i]} checked={equal[i] || picked.includes(i)} onChange={() => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))} /><span aria-hidden="true">{d}</span><span className="ml-auto text-[11.500px] text-faint">{equal[i] ? "Same hours" : !week[i].enabled && "Turns it on"}</span></label></li>
      ))}</ul>
      <p className="mt-1 text-[11.500px] leading-4 text-faint">Replaces the hours on the days you pick.</p>
      <div className="mt-2 flex items-start justify-end gap-2"><Btn look="line" onClick={onClose} className="h-[35px] rounded-[10px] px-[14px] text-[13px]">Cancel</Btn><Btn disabled={!picked.length} onClick={() => onCopy(picked)} className="h-[33px] rounded-[10px] px-[14px] text-[13px] disabled:opacity-40">{picked.length === 1 ? `Copy to ${DAYS[picked[0]]}` : `Copy to ${picked.length} days`}</Btn></div>
    </div>
  );
}

export function WeeklyHours({ week, onChange, blocked }: { week: DayHours[]; onChange: (w: DayHours[]) => void; blocked: (editing: boolean) => void }) {
  const [edit, setEditState] = useState<{ day: number; slot: number } | null>(null);
  const [copy, setCopy] = useState<number | null>(null);
  const setEdit = (e: typeof edit) => { setEditState(e); blocked(!!e); };
  const setDay = (i: number, d: DayHours) => onChange(week.map((x, j) => (j === i ? d : x)));

  /** First free hours for a new slot: an hour after the last one when there is room. */
  const suggest = (d: DayHours): TimeRange | null => {
    const last = Math.max(0, ...d.ranges.map((r) => r.end));
    if (!d.ranges.length) return { start: 600, end: 1080 };
    if (last + 60 < 1440) return { start: last + 60, end: Math.min(last + 180, 1440) };
    if (last + STEP <= 1440) return { start: last, end: 1440 };
    for (let t = 0; t < 1440; t += STEP) if (!d.ranges.some((r) => t >= r.start && t < r.end)) return { start: t, end: t + STEP };
    return null;
  };
  return (
    <ul className="mt-4">
      {week.map((d, i) => {
        const editing = edit?.day === i, adding = editing && edit.slot === d.ranges.length;
        const next = suggest(d);
        const save = (r: TimeRange) => { const ranges = [...d.ranges]; ranges[edit!.slot] = r; setDay(i, { enabled: true, ranges: ranges.sort((a, b) => a.start - b.start) }); setEdit(null); };
        return (
          <li key={DAYS[i]} className={`relative flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3 last:border-0 sm:flex-nowrap ${i === 6 && !d.enabled ? "sm:h-[45px]" : "sm:min-h-[58px]"}`}>
            <Check label={DAYS[i]} checked={d.enabled} onChange={() => { setEdit(null); setDay(i, d.enabled ? { ...d, enabled: false } : { enabled: true, ranges: d.ranges.length ? d.ranges : [{ start: 600, end: 1080 }] }); }} />
            <span className={`w-[100px] shrink-0 text-[14px] ${d.enabled ? "font-semibold" : "font-medium text-faint"}`}>{DAYS[i]}</span>
            {d.enabled ? (
              <div className="order-last flex w-full min-w-0 flex-wrap items-center gap-2 sm:order-none sm:w-auto sm:flex-1">
                {d.ranges.map((r, k) => editing && edit.slot === k
                  ? <SlotEditor key={k} isNew={false} others={d.ranges.filter((_, x) => x !== k)} value={r} onSave={save} onClose={() => setEdit(null)} onRemove={() => { const ranges = d.ranges.filter((_, x) => x !== k); setDay(i, { enabled: ranges.length > 0, ranges }); setEdit(null); }} />
                  : <button key={k} type="button" onClick={() => setEdit({ day: i, slot: k })} aria-label={`Edit ${DAYS[i]} ${rangeText(r)}`} className="h-[33px] whitespace-nowrap rounded-lg border border-line px-3 text-[13px] font-medium hover:border-ink">{rangeText(r)}</button>)}
                {adding && next && <div className="basis-full"><SlotEditor isNew others={d.ranges} value={next} onSave={save} onClose={() => setEdit(null)} onRemove={() => setEdit(null)} /></div>}
                {!editing && next && <button type="button" onClick={() => { setCopy(null); setEdit({ day: i, slot: d.ranges.length }); }} aria-label={`Add hours on ${DAYS[i]}`} className="flex size-[30px] items-center justify-center rounded-lg border border-line hover:border-ink"><Icon name="plus" size={10} weight={3} /></button>}
              </div>
            ) : <span className="flex-1 text-[13px] text-faint">Unavailable</span>}
            <button type="button" data-copy disabled={!d.enabled} onClick={() => setCopy(copy === i ? null : i)} aria-expanded={copy === i} aria-label={`Copy ${DAYS[i]}’s hours`} className={`ml-auto shrink-0 text-[12.500px] disabled:cursor-not-allowed ${copy === i ? "font-semibold text-ink" : "font-medium text-faint enabled:hover:text-ink"}`}>Copy</button>
            {copy === i && <CopyPopover week={week} from={i} onClose={() => setCopy(null)} onCopy={(days) => { onChange(week.map((x, j) => (days.includes(j) ? { enabled: true, ranges: d.ranges.map((r) => ({ ...r })) } : x))); setCopy(null); }} />}
          </li>
        );
      })}
    </ul>
  );
}
