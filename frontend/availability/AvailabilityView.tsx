"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, messageOf } from "@/frontend/api";
import { Icon } from "@/frontend/components/Icon";
import { Menu, type Option } from "@/frontend/components/Menu";
import { Btn, Overlay } from "@/frontend/components/ui";
import { useDemo } from "@/frontend/dashboard/Demo";
import { dateOnlyLabel, rupees } from "@/frontend/format";
import type { Availability, Booking } from "@/shared/types";
import { UnavailableDialog } from "./UnavailableDialog";
import { WeeklyHours } from "./WeeklyHours";

type Tab = "availability" | "pricing";
type Leave = { to: string } | { tab: Tab } | null;
const RECOMMENDED = { breakMin: 15, noticeHours: 24, windowDays: 30 };
const opts = (list: [number, string][]): Option[] => list.map(([v, label]) => ({ value: String(v), label }));
const RULES = [
  { key: "breakMin", label: "Break between calls", options: opts([[0, "No break"], [5, "5 min"], [10, "10 min"], [15, "15 min"], [30, "30 min"], [60, "1 hour"]]) },
  { key: "noticeHours", label: "Notice before a booking", options: opts([[2, "2 hours"], [12, "12 hours"], [24, "24 hours"], [48, "48 hours"], [168, "1 week"]]) },
  { key: "windowDays", label: "Book up to", options: opts([[7, "7 days ahead"], [14, "14 days ahead"], [30, "30 days ahead"], [60, "60 days ahead"], [90, "90 days ahead"]]) },
] as const;
const ZONES: Option[] = [["Asia/Kolkata", "IST"], ["Asia/Dubai", "GST"], ["Asia/Singapore", "SGT"], ["Europe/London", "UK"], ["America/New_York", "ET"], ["America/Los_Angeles", "PT"], ["Australia/Sydney", "AET"]].map(([v, s]) => ({ value: v, label: `${v} (${s})` }));
const card = "rounded-[14px] border border-line";

export function AvailabilityView({ initial, calls, firstTime, startTab, username, isDemo }: { initial: Availability; calls: Booking[]; firstTime: boolean; startTab: Tab | null; username: string; isDemo: boolean }) {
  const router = useRouter();
  const { now, toast } = useDemo();
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState<Tab>(startTab ?? "availability");
  const [first, setFirst] = useState(firstTime);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [leave, setLeave] = useState<Leave>(null);
  const [justSaved, setJustSaved] = useState(false);
  const leaving = useRef(false);

  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const canSave = dirty || first;
  const update = (p: Partial<Availability>) => { setDraft((d) => ({ ...d, ...p })); setJustSaved(false); };
  // The design keeps this fixed link for its sample account. Everyone else sees their own.
  const link = isDemo ? "creator.link/aisha" : `creator.link/${username}`;

  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => { if (!leaving.current) e.preventDefault(); };
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a || leaving.current || a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey || a.origin !== location.origin) return;
      e.preventDefault(); e.stopPropagation();
      setLeave({ to: a.pathname + a.search });
    };
    window.addEventListener("beforeunload", unload); document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [dirty]);

  const save = async (): Promise<boolean> => {
    setSaving(true);
    try {
      const { availability } = await api<{ availability: Availability }>("availability", "PUT", { availability: draft });
      setSaved(availability); setDraft(availability); setFirst(false); setJustSaved(true);
      toast(tab === "pricing" ? "Prices saved · Your booked calls stay as they are" : "Availability saved · Your booked calls stay as they are");
      return true;
    } catch (e) { toast(messageOf(e), { bad: true }); return false; } finally { setSaving(false); }
  };
  const proceed = () => {
    if (!leave) return;
    if ("to" in leave) { leaving.current = true; router.push(leave.to); router.refresh(); } else setTab(leave.tab);
    setLeave(null);
  };
  const goTab = (t: Tab) => { if (t === tab) return; if (dirty) setLeave({ tab: t }); else setTab(t); };
  const what = tab === "pricing" ? "prices" : JSON.stringify(saved.week) !== JSON.stringify(draft.week) ? "weekly hours" : "availability settings";
  const copyLink = async () => { try { await navigator.clipboard.writeText(`https://${link}`); toast("Booking link copied"); } catch { toast("Couldn’t copy. Select the link and copy it yourself.", { bad: true }); } };
  const tabbed = !!startTab;

  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-32 pt-6 lg:pl-[34px] lg:pr-10 lg:pt-7">
      <Link href={first ? "/bookings/intro" : "/bookings"} className="flex h-[18px] w-fit items-center gap-[7px] text-[13px] font-medium text-muted hover:text-ink"><Icon name="arrowLeft" size={12} />Bookings</Link>
      <div className="mt-[22px] flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[24px] font-semibold leading-8">{tabbed ? "Availability & pricing" : "Availability"}</h1><p className="mt-1 text-[14px] leading-5 text-muted">Set when people can book you, and what your calls cost.</p></div>
        <div className="flex flex-wrap items-start gap-3 sm:mb-2">
          <Menu label="Time zone" value={draft.timezone} options={ZONES} onChange={(timezone) => update({ timezone })} button={<Icon name="globe" size={13} />} menuClass="right-0 top-[44px] w-[230px]" className="flex h-[39px] items-center gap-[9px] rounded-[10px] border border-line px-[15px] text-[13px] font-medium" size={11} />
          <Btn onClick={() => void save()} busy={saving} disabled={!canSave || editing} className="h-10 rounded-[10px] px-[18px] text-[14px] disabled:bg-[#eceae7] disabled:text-[#a5a4ad]">{saving ? "Saving…" : tab === "pricing" ? "Save prices" : "Save availability"}</Btn>
        </div>
      </div>
      {tabbed && (
        <div role="tablist" aria-label="Availability and pricing" className="mt-6 flex w-fit rounded-xl border border-line p-[4px]">
          {([["availability", "Availability", "calendar"], ["pricing", "Pricing", "dollar"]] as const).map(([id, label, icon]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => goTab(id)} className={`flex h-9 items-center gap-[10px] rounded-[9px] px-[19px] text-[14px] font-medium ${tab === id ? "bg-ink text-white" : "text-muted hover:text-ink"}`}><Icon name={icon} size={13} />{label}</button>)}
        </div>
      )}

      {tab === "pricing" ? (
        <section className={`${card} mt-6 max-w-[716px] p-6`}>
          <h2 className="text-[16px] font-semibold">Call prices</h2><p className="mt-1 text-[13px] leading-[18px] text-muted">What fans pay for each call. New prices only apply to new bookings.</p>
          {([["video30", "Video call", "30 min", "video"], ["voice15", "Voice call", "15 min", "phone"]] as const).map(([k, label, len, icon]) => (
            <div key={k} className="flex items-center gap-3 border-b border-line py-4 last:border-0 last:pb-0"><span className="flex size-9 items-center justify-center rounded-lg bg-soft"><Icon name={icon} size={16} /></span><label htmlFor={k} className="flex-1 text-[14px] font-semibold">{label}<span className="block text-[13px] font-normal text-muted">{len}</span></label><div className="flex h-10 items-center rounded-[10px] border border-line px-3 text-[14px] focus-within:border-ink">₹<input id={k} inputMode="numeric" value={draft.pricing[k]} onChange={(e) => update({ pricing: { ...draft.pricing, [k]: Math.min(1_000_000, Number(e.target.value.replace(/\D/g, "")) || 0) } })} className="ml-1 w-20 bg-transparent font-medium outline-none" /></div></div>
          ))}
          <p className="mt-4 text-[12.500px] text-muted">Fans will see {rupees(draft.pricing.video30)} for video and {rupees(draft.pricing.voice15)} for voice.</p>
        </section>
      ) : (
        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[716px_minmax(0,360px)]">
          <section className={`${card} px-4 pb-6 pt-6 sm:px-6`}>
            <h2 className="text-[16px] font-semibold leading-[22px]">Weekly hours</h2>
            <p className="mt-1 text-[13px] leading-[18px] text-muted">Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
            <WeeklyHours week={draft.week} onChange={(week) => update({ week })} blocked={setEditing} />
            <p className="mt-[18px] flex gap-3 rounded-[10px] bg-soft px-[14px] py-[11px] text-[12.5px] leading-[18px] tracking-[-0.01em] text-body"><Icon name="shield" size={14} className="mt-[2px]" />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
          </section>
          <div className="space-y-4">
            <section className={`${card} p-5`}>
              <h2 className="text-[15px] font-semibold leading-5">Unavailable days</h2><p className="mt-3 text-[12px] leading-4 text-muted">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              {draft.unavailable.map((u) => { const one = u.from === u.to, cross = u.from.slice(0, 7) !== u.to.slice(0, 7); return (
                <div key={u.id} className="mt-3 flex min-h-[55px] items-center gap-[13px] rounded-[10px] bg-soft px-[13px] py-2"><div className="text-center"><p className="text-[10.500px] font-medium uppercase leading-4 text-faint">{dateOnlyLabel(u.from, { month: "short" })}</p><p className="whitespace-nowrap text-[15px] font-semibold leading-[17px]">{Number(u.from.slice(8))}{!one && `–${cross ? `${dateOnlyLabel(u.to, { month: "short" })} ` : ""}${Number(u.to.slice(8))}`}</p></div><div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold leading-[18px]">{u.note || "Unavailable"}</p><p className="text-[12px] leading-[18px] text-muted">Unavailable all day</p></div><button type="button" onClick={() => update({ unavailable: draft.unavailable.filter((x) => x.id !== u.id) })} aria-label={`Remove ${u.note || "unavailable days"}`} className="flex size-7 items-center justify-center text-muted hover:text-ink"><Icon name="close" size={12} /></button></div>
              ); })}
              <Btn look="line" onClick={() => setAdding(true)} className="mt-3 h-[35px] w-full rounded-[10px] text-[13px]">Add unavailable days</Btn>
            </section>
            <section className={`${card} p-5`}>
              <h2 className="text-[15px] font-semibold leading-5">Booking rules</h2><p className="mt-3 text-[12px] leading-4 text-muted">Recommended settings — most creators keep these.</p>
              <div className="mt-[14px] space-y-[14px]">{RULES.map((r) => <div key={r.key} className="flex items-center justify-between text-[13px] text-body"><span className="font-medium">{r.label}</span><Menu label={r.label} value={String(draft.rules[r.key])} options={r.options} onChange={(v) => update({ rules: { ...draft.rules, [r.key]: Number(v) } })} menuClass="right-0 top-[36px] w-[170px]" className="flex h-[31px] items-center gap-2 rounded-lg bg-soft px-[10px] text-[13px] font-medium text-ink" size={10} /></div>)}</div>
              <button type="button" onClick={() => update({ rules: RECOMMENDED })} className="mt-[13px] text-[12px] font-medium leading-[18px] text-body">Reset to recommended</button>
            </section>
            {!tabbed && !justSaved && !dirty && (
              <section className={`${card} p-5`}><h2 className="text-[15px] font-semibold leading-5">Barter collaborations</h2><p className="mt-3 text-[12px] leading-4 text-muted">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p><p className="mt-[10px] flex items-center gap-2 text-[12.5px] font-medium leading-[18px] tracking-[-0.015em]"><span className="size-2 shrink-0 rounded-full bg-ink" />Available to you — under 10,000 Instagram followers</p><p className="mt-[9px] text-[12px] leading-4 text-muted">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p></section>
            )}
          </div>
        </div>
      )}

      {!justSaved && (
        <aside aria-label="Your booking page" className="fixed bottom-[25px] right-4 z-20 flex h-[53px] items-center gap-[10px] rounded-full border border-line bg-white pl-4 pr-[7px] shadow-pop lg:right-[32px]"><Icon name="globe" size={15} /><p className="text-[11.500px] leading-[15px] text-body">Your booking page<span className="block text-[13px] font-semibold text-ink">{link}</span></p><Btn look="line" onClick={() => void copyLink()} className="h-[35px] rounded-full px-[14px] text-[13px]">Copy</Btn><Btn onClick={() => window.open("/onboarding/website", "_blank", "noopener")} className="h-[33px] rounded-full px-[15px] text-[13px]"><Icon name="arrowUpRight" size={12} />Open</Btn></aside>
      )}

      {adding && <UnavailableDialog now={now} taken={draft.unavailable} calls={calls} noticeHours={draft.rules.noticeHours} onClose={() => setAdding(false)} onAdd={(u) => { update({ unavailable: [...draft.unavailable, u].sort((a, b) => a.from.localeCompare(b.from)) }); setAdding(false); }} />}
      {leave && (
        <Overlay label={`Save changes to ${tab === "pricing" ? "prices" : "availability"}?`} onClose={() => !saving && setLeave(null)} className="w-full max-w-[440px] rounded-[18px] bg-white p-6 shadow-pop">
          <h2 className="text-[18px] font-semibold leading-6">Save changes to {tab === "pricing" ? "prices" : "availability"}?</h2>
          <p className="mt-3 text-[14px] leading-[21px] text-muted">You changed your {what}. {"to" in leave ? "If you leave now, these changes won’t be saved." : `Save them before you switch to ${leave.tab === "pricing" ? "Pricing" : "Availability"}, or they’ll be lost.`}</p>
          <div className="mt-[14px] grid grid-cols-2 items-start gap-[10px]"><Btn look="line" disabled={saving} onClick={() => { setDraft(saved); setEditing(false); proceed(); }} className="h-[42px] rounded-[10px] text-[14px]">Discard</Btn><Btn busy={saving} onClick={async () => { if (await save()) proceed(); }} className="h-10 rounded-[10px] text-[14px]">{"to" in leave ? "Save and leave" : tab === "pricing" ? "Save prices" : "Save availability"}</Btn></div>
          <button type="button" onClick={() => setLeave(null)} className="mt-3 h-[21px] w-full text-[13px] font-semibold text-body">{"to" in leave ? "Keep editing" : `Stay on ${tab === "pricing" ? "Pricing" : "Availability"}`}</button>
        </Overlay>
      )}
    </main>
  );
}
