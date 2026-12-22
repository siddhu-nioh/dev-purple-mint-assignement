"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, messageOf } from "@/frontend/api";
import { Icon } from "@/frontend/components/Icon";
import { Btn } from "@/frontend/components/ui";
import { useDemo } from "@/frontend/dashboard/Demo";
import { callLabel, dateLabel, dayKey, dayNumber, duration, end, firstName, rupees, start, time, timeRange, weekday } from "@/frontend/format";
import { DEMO_NOW } from "@/shared/demo";
import type { Booking } from "@/shared/types";
import { DetailsDrawer } from "./DetailsDrawer";
import { AiCallsDialog, CancelDialog, DeclineDialog, LobbyDialog, PastCallsDialog } from "./Dialogs";

type Open = { kind: "details" | "decline" | "lobby"; id: string } | { kind: "cancel"; ids: string[] } | { kind: "past" | "ai" } | null;
type Action = "accept" | "decline" | "undo-decline" | "cancel" | "undo-cancel";
const WEEK = 7 * 24 * 60 * 60_000;
const FACES = ["priya", "rohan", "kabir", "ananya"];

export function Avatar({ b }: { b: Booking }) {
  const face = FACES.find((f) => b.id === f || b.id.startsWith(`${f}-`));
  // eslint-disable-next-line @next/next/no-img-element -- 24px asset, no optimisation needed
  return face ? <img src={`/${face}.png`} alt="" width={24} height={24} className="size-6 shrink-0 rounded-full" />
    : <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-soft text-[12px] font-semibold text-body">{b.name[0]}</span>;
}

const KindIcon = ({ b, size }: { b: Booking; size: number }) => <Icon name={b.kind === "video" ? "video" : "phone"} size={size} weight={1.6} />;
/** The design keeps these deadlines fixed while the call clock moves, so they count from the demo start. */
export const RespondPill = ({ b }: { b: Booking }) => {
  if (!b.respondBy) return null;
  return <span className="inline-flex h-[22px] items-center gap-[6px] whitespace-nowrap rounded-full bg-amber-soft px-[10px] text-[11.5px] font-medium text-amber"><Icon name="clock" size={11} weight={1.8} />Respond in {Math.round((new Date(b.respondBy).getTime() - new Date(DEMO_NOW).getTime()) / 3_600_000)}h</span>;
};
const Count = ({ n }: { n: number }) => <span className="ml-2 inline-flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-soft px-[7px] text-[12px] font-semibold tracking-normal text-ink">{n}</span>;

function Stats() {
  return (
    <section aria-label="Totals" className="mt-[31px] border-b border-[#ededed] pb-[22px] lg:mr-[7px]">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
        {["Total live streams", "Total video calls", "Total audio calls", "Total bookings"].map((t) => (
          <div key={t} className="h-[134px] rounded-lg border border-[#ededed] p-[10px]">
            <div className="flex h-16 gap-[5px] rounded bg-[#f5f5f5] px-[6px] pt-[6px]">
              <span className="flex size-[19px] shrink-0 items-center justify-center rounded bg-[#e5deeb] text-[#613584]"><Icon name="live" size={14} weight={1.8} /></span>
              <span><span className="block text-[15px] leading-[21px] text-[#808080]">{t}</span><span className="mt-[2px] block text-[18px] font-semibold leading-[22px] text-black">1,000</span></span>
            </div>
            <p className="mt-[22px] flex items-center gap-[6px] pl-1 text-[16px] leading-5 text-[#808080]"><Icon name="trend" size={16} weight={1.8} className="text-[#393]" /><span><span className="font-medium text-[#393]">+12</span> from last week</span></p>
          </div>
        ))}
      </div>
    </section>
  );
}

function RequestCard({ b, busy, selected, onOpen, onDecline, onAccept }: { b: Booking; busy: boolean; selected: boolean; onOpen: () => void; onDecline: () => void; onAccept: () => void }) {
  return (
    <article className={`rounded-[14px] border p-5 ${selected ? "border-ink ring-1 ring-ink" : "border-line"}`}>
      <div className="flex min-h-12 justify-between gap-3">
        <div className="flex min-w-0 gap-2">
          <Avatar b={b} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-[18px]"><h3 className="text-[15px] font-semibold leading-6">{b.name}</h3><span className="flex items-center gap-[6px] text-[11.5px] font-medium text-body"><KindIcon b={b} size={13} />{callLabel(b)}</span></div>
            <p className="mt-[2px] text-[13px] leading-[18px] text-muted">{b.handle} · {b.history}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end"><p className="text-[15px] font-semibold leading-6">{rupees(b.price)}</p><div className="mt-[2px]"><RespondPill b={b} /></div></div>
      </div>
      <p className="mt-3 flex items-center gap-[7px] text-[13px] font-medium leading-[17px] text-body"><Icon name="calendar" size={13} />{dateLabel(start(b))} · {timeRange(b)}</p>
      {b.otherRequests > 0 && <p className="mt-2 flex w-fit items-center gap-[7px] rounded-[7px] bg-soft px-[9px] py-[3px] text-[11.5px] font-medium leading-4 text-body"><Icon name="clock" size={11} weight={1.8} />{b.otherRequests} other request{b.otherRequests > 1 ? "s" : ""} for this time · the first one you accept gets the slot</p>}
      <div className="mt-[14px] flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onOpen} className="flex items-center gap-[5px] text-[13px] font-medium text-body">View details<Icon name="right" size={12} /></button>
        <div className="ml-auto flex items-center gap-[10px]">
          <Btn look="line" onClick={onDecline} disabled={busy} className="h-[35px] rounded-[10px] px-[14px] text-[13px]">Decline</Btn>
          <Btn onClick={onAccept} busy={busy} className="h-[33px] rounded-[10px] px-[14px] text-[13px]">Accept</Btn>
        </div>
      </div>
    </article>
  );
}

type CallState = "waiting" | "open" | "live";
const stateOf = (b: Booking, now: Date): CallState => (now >= start(b) ? "live" : start(b).getTime() - now.getTime() <= 10 * 60_000 ? "open" : "waiting");

function UpcomingRow({ b, now, menuOpen, onMenu, onDetails, onJoin, onCancel }: { b: Booking; now: Date; menuOpen: boolean; onMenu: () => void; onDetails: () => void; onJoin: () => void; onCancel: () => void }) {
  const today = dayKey(start(b)) === dayKey(now);
  const state = stateOf(b, now);
  return (
    <li className="relative flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4 last:border-0 sm:flex-nowrap sm:pr-[14px]">
      <div className={`flex h-[54px] w-[54px] shrink-0 flex-col items-center justify-center rounded-[10px] ${today ? "bg-ink text-white" : "bg-soft"}`}>
        <span className={`text-[10px] font-semibold leading-[13px] tracking-[0.04em] ${today ? "text-[#d9d8de]" : "text-faint"}`}>{today ? "TODAY" : weekday(start(b))}</span><span className="mt-[3px] text-[18px] font-semibold leading-[21px]">{dayNumber(start(b))}</span>
      </div>
      <div className="flex min-w-0 grow basis-[calc(100%-70px)] gap-2 sm:basis-0"><Avatar b={b} />
        <div className="min-w-0"><h3 className="text-[14px] font-semibold leading-[18px]">{b.name}</h3><p className="mt-1 flex items-center gap-2 text-[13px] leading-[18px] text-muted"><KindIcon b={b} size={13} /><span>{timeRange(b)} · {callLabel(b)}{b.price > 0 && ` · ${rupees(b.price)}`}</span></p></div>
      </div>
      <div className="ml-auto flex shrink-0 items-center">
        {!today && <Btn look="line" onClick={onDetails} className="mr-4 h-[35px] rounded-[10px] px-[14px] text-[13px]">Details</Btn>}
        {today && state === "waiting" && <span className="mr-[27px] flex items-center gap-[7px] text-[12px] font-medium text-body"><Icon name="clock" size={11} weight={1.8} />Starts in {duration(start(b).getTime() - now.getTime())}</span>}
        {today && state === "open" && <><span className="mr-4 flex h-7 items-center gap-[7px] rounded-full bg-green-soft px-[10px] text-[12px] font-medium text-green"><Icon name="clock" size={11} weight={1.8} />Starts in {duration(start(b).getTime() - now.getTime())}</span><Btn onClick={onJoin} className="mr-4 h-[33px] rounded-[10px] px-[14px] text-[13px]"><Icon name="video" size={14} />Join</Btn></>}
        {today && state === "live" && <><span className="mr-4 flex h-7 items-center gap-[6px] rounded-full bg-[#fdecec] px-[10px] text-[12px] font-medium text-[#b42324]"><span className="size-[6px] rounded-full bg-red" />Live</span><Btn look="red" onClick={onJoin} className="mr-4 h-[33px] rounded-[10px] px-[14px] text-[13px] font-medium"><Icon name="video" size={14} />Join now</Btn></>}
        <button type="button" data-more onClick={onMenu} aria-label={`More options for ${b.name}`} aria-expanded={menuOpen} className="flex size-9 items-center justify-center rounded-lg text-ink hover:bg-soft"><Icon name="dots" size={15} /></button>
      </div>
      {menuOpen && (
        <div data-more role="menu" className="animate-pop absolute right-4 top-[62px] z-20 w-40 rounded-xl border border-line bg-white p-1 text-[13px] shadow-pop">
          <button type="button" role="menuitem" onClick={onDetails} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-soft">View details</button>
          <button type="button" role="menuitem" onClick={onCancel} className="block w-full rounded-lg px-3 py-2 text-left text-danger hover:bg-soft">Cancel call</button>
        </div>
      )}
    </li>
  );
}

function NextCall({ b, now, onJoin }: { b: Booking | undefined; now: Date; onJoin: () => void }) {
  if (!b) return (
    <section className="rounded-[14px] bg-ink p-5 text-white"><h2 className="text-[15px] font-semibold">No calls coming up</h2><p className="mt-1 text-[13px] text-[#a5a4ad]">Accept a request and your next call will show here.</p></section>
  );
  const state = stateOf(b, now), first = firstName(b.name), gap = start(b).getTime() - now.getTime();
  const today = dayKey(start(b)) === dayKey(now);
  const opens = new Date(start(b).getTime() - 10 * 60_000);
  return (
    <section aria-label="Next call" className="rounded-[14px] bg-ink p-5 text-white">
      <div className="flex items-center justify-between"><h2 className="flex h-[22px] items-center rounded-full bg-[#2e2d34] px-[10px] text-[11.5px] text-[#dddce1]">{state === "live" ? "Live now" : "Next call"}</h2><span className="text-[12px] text-[#dddce1]">{state === "live" ? `Started ${duration(-gap)} ago` : `in ${duration(gap)}`}</span></div>
      <div className="mt-[14px] flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#2e2d34] text-[14px] font-semibold">{b.name[0]}</span><div><p className="text-[15px] font-semibold leading-[19px]">{b.name}</p><p className="mt-[3px] text-[12px] leading-4 text-[#c8c7d0]">{today ? "Today" : dateLabel(start(b))} · {time(start(b))} · {callLabel(b)}</p></div></div>
      {state === "waiting"
        ? <button type="button" disabled className="mt-[14px] h-[33px] w-full rounded-[10px] bg-[#2e2d34] text-[13px] font-semibold text-[#c8c7d0]">Opens {today ? "" : `${dateLabel(opens)} `}at {time(opens)}</button>
        : <button type="button" onClick={onJoin} className={`mt-[14px] h-[33px] w-full rounded-[10px] text-[13px] ${state === "live" ? "bg-[#dc4446] font-medium text-white" : "bg-white font-semibold text-ink"}`}>{state === "live" ? "Join now" : "Join call"}</button>}
      <p className="mt-[14px] text-[11.5px] leading-[14px] tracking-[-0.01em] text-faint">{state === "live" ? `${first} is waiting for you.` : state === "open" ? `Check your camera and mic in the lobby before ${first} joins.` : "You can join 10 minutes before the call."}</p>
    </section>
  );
}

export function BookingsView({ initial }: { initial: Booking[] }) {
  const { now, toast } = useDemo();
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState<Open>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [later, setLater] = useState(false);

  useEffect(() => {
    if (!menu) return;
    const out = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("[data-more]")) setMenu(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(null); };
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, [menu]);

  const act = async (id: string, action: Action, extra?: { reason: string; note: string }) => {
    const { booking } = await api<{ booking: Booking }>(`bookings/${encodeURIComponent(id)}`, "PATCH", { action, ...extra });
    setList((l) => l.map((b) => (b.id === id ? booking : b)));
    return booking;
  };
  /** Runs an action, shows a red toast if it fails and returns whether it worked. */
  const attempt = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try { await fn(); return true; } catch (e) { toast(messageOf(e), { bad: true }); return false; } finally { setBusy(null); }
  };
  const accept = (b: Booking) => attempt(b.id, async () => { await act(b.id, "accept"); setOpen(null); toast(`Request accepted · ${b.name}, ${dateLabel(start(b))} at ${time(start(b))}`); });
  const undo = (ids: string[], action: Action) => void attempt("undo", async () => { for (const id of ids) await act(id, action); });
  const decline = (b: Booking, reason: string, note: string) => attempt(b.id, async () => {
    await act(b.id, "decline", { reason, note });
    setOpen(null);
    toast(`Request declined · ${firstName(b.name)} is refunded ${rupees(b.price)}`, { undo: () => undo([b.id], "undo-decline") });
  });
  const cancel = (calls: Booking[], reason: string, note: string) => attempt("cancel", async () => {
    const done: string[] = [];
    try { for (const b of calls) { await act(b.id, "cancel", { reason, note }); done.push(b.id); } }
    finally { if (done.length) { setOpen(null); toast(done.length === 1 ? `Call cancelled · ${firstName(calls[0].name)} is told and refunded` : `${done.length} calls cancelled · Everyone is told and refunded`, { undo: () => undo(done, "undo-cancel") }); } }
  });

  const byTime = [...list].sort((a, b) => start(a).getTime() - start(b).getTime());
  const requests = byTime.filter((b) => b.status === "requested");
  const upcoming = byTime.filter((b) => b.status === "upcoming" && end(b) > now);
  const soon = upcoming.filter((b) => start(b).getTime() - now.getTime() < WEEK);
  const rest = upcoming.length - soon.length;
  const shown = later ? upcoming : soon;
  const picked = open && "id" in open ? list.find((b) => b.id === open.id) : undefined;

  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-28 pt-6 lg:pl-[34px] lg:pr-10 lg:pt-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-[24px] font-semibold leading-8">Bookings</h1><p className="mt-1 text-[14px] leading-5 text-muted">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div>
        <Link href="/bookings/availability?tab=availability" className="flex h-[42px] items-center gap-[10px] rounded-[10px] border border-line px-[19px] text-[14px] font-semibold hover:bg-soft sm:mt-[6px]"><Icon name="calendar" size={14} weight={1.700} />Manage availability &amp; Pricing</Link>
      </div>
      <Stats />
      <div className="mt-[33px] grid items-start gap-6 xl:grid-cols-[736px_minmax(0,340px)]">
        <div className="min-w-0">
          <div className="flex h-[18px] justify-end"><button type="button" onClick={() => setOpen({ kind: "past" })} className="flex items-center gap-[9px] text-[13px] font-medium text-body">Past calls<Icon name="right" size={12} /></button></div>
          <section aria-label="Needs your response" className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"><h2 className="flex items-center text-[11.5px] font-semibold leading-[18px] tracking-[0.05em] text-muted">NEEDS YOUR RESPONSE<Count n={requests.length} /></h2><p className="text-[12px] leading-[18px] text-faint">Unanswered requests expire after 48h, or 2h before the call</p></div>
            <div className="mt-3 space-y-3">
              {requests.map((b) => <RequestCard key={b.id} b={b} busy={busy === b.id} selected={open?.kind === "details" && open.id === b.id} onOpen={() => setOpen({ kind: "details", id: b.id })} onDecline={() => setOpen({ kind: "decline", id: b.id })} onAccept={() => void accept(b)} />)}
              {!requests.length && <p className="rounded-[14px] border border-dashed border-line px-5 py-8 text-center text-[13px] text-muted">You&apos;re all caught up. New requests will show here.</p>}
            </div>
          </section>
          <section aria-label="Upcoming calls" className="mt-6">
            <h2 className="flex items-center text-[11.5px] font-semibold leading-[18px] tracking-[0.05em] text-muted">UPCOMING<Count n={shown.length} /></h2>
            {shown.length ? (
              <ul className="mt-3 rounded-[14px] border border-line">
                {shown.map((b) => <UpcomingRow key={b.id} b={b} now={now} menuOpen={menu === b.id} onMenu={() => setMenu(menu === b.id ? null : b.id)} onDetails={() => { setMenu(null); setOpen({ kind: "details", id: b.id }); }} onJoin={() => setOpen({ kind: "lobby", id: b.id })} onCancel={() => { setMenu(null); setOpen({ kind: "cancel", ids: [b.id] }); }} />)}
              </ul>
            ) : <p className="mt-3 rounded-[14px] border border-dashed border-line px-5 py-8 text-center text-[13px] text-muted">No calls in the next 7 days.</p>}
            {rest > 0 && <button type="button" onClick={() => setLater(!later)} className="mt-3 text-[13px] font-medium text-body underline underline-offset-2">{later ? "Show the next 7 days only" : `Show ${rest} later call${rest > 1 ? "s" : ""}`}</button>}
          </section>
        </div>
        <aside className="order-first space-y-4 xl:order-none">
          <NextCall b={upcoming[0]} now={now} onJoin={() => setOpen({ kind: "lobby", id: upcoming[0].id })} />
          <section className="flex min-h-[60px] items-center gap-[10px] rounded-[14px] border border-line px-[17px] py-3"><Icon name="sparkle" size={17} weight={1.700} /><p className="flex-1 text-[13px] font-medium leading-[17px]">Your AI agent spoke with 2 brands — Zomato and Lenskart</p><button type="button" onClick={() => setOpen({ kind: "ai" })} className="flex items-center gap-[5px] text-[13px] font-semibold">View all<Icon name="right" size={12} /></button></section>
        </aside>
      </div>

      {menu && upcoming.length > 0 && <button type="button" data-more onClick={() => { setMenu(null); setOpen({ kind: "cancel", ids: upcoming.map((b) => b.id) }); }} className="animate-pop fixed bottom-[51px] left-1/2 z-20 h-[47px] w-[198px] -translate-x-1/2 rounded-[10px] bg-red text-[13px] font-medium text-white shadow-card lg:left-[588px] lg:translate-x-0">Cancel all upcoming calls</button>}

      {open?.kind === "details" && picked && <DetailsDrawer b={picked} busy={busy === picked.id} onClose={() => setOpen(null)} onAccept={() => void accept(picked)} onDecline={() => setOpen({ kind: "decline", id: picked.id })} onCancel={() => setOpen({ kind: "cancel", ids: [picked.id] })} />}
      {open?.kind === "decline" && picked && <DeclineDialog b={picked} busy={busy === picked.id} onClose={() => setOpen(null)} onSubmit={(r, n) => void decline(picked, r, n)} />}
      {open?.kind === "cancel" && <CancelDialog calls={upcoming.filter((b) => open.ids.includes(b.id))} busy={busy === "cancel"} onClose={() => setOpen(null)} onSubmit={(c, r, n) => void cancel(c, r, n)} />}
      {open?.kind === "lobby" && picked && <LobbyDialog b={picked} onClose={() => setOpen(null)} />}
      {open?.kind === "past" && <PastCallsDialog calls={byTime.filter((b) => b.status === "completed").reverse()} onClose={() => setOpen(null)} />}
      {open?.kind === "ai" && <AiCallsDialog onClose={() => setOpen(null)} />}
    </main>
  );
}
