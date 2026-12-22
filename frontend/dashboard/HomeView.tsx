"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LobbyDialog } from "@/frontend/bookings/Dialogs";
import { Icon } from "@/frontend/components/Icon";
import { Btn } from "@/frontend/components/ui";
import { callLabel, dateLabel, dateOnlyLabel, duration, end, firstName, rupees, start, time } from "@/frontend/format";
import { earned, MONEY, visitDate, VISITS } from "@/frontend/sample/data";
import { useSaved } from "@/frontend/sample/useSaved";
import { Face } from "@/frontend/sections/parts";
import type { Booking } from "@/shared/types";
import { useDemo } from "./Demo";

const box = "h-[380px] rounded-[14px] border border-line p-5";
const photoOf = (id: string) => { const f = ["kabir", "ananya", "rohan", "priya"].find((n) => id === n || id.startsWith(`${n}-`)); return f && `/${f}.png`; };

export function HomeView({ name, calls, requests }: { name: string; calls: Booking[]; requests: number }) {
  const { now, moment, setMoment, toast } = useDemo();
  const [hidden, setHidden] = useState<string | null>(null);
  const [lobby, setLobby] = useState(false);
  const [remind, setRemind] = useState(false);
  const call = calls.find((b) => end(b) > now && start(b).getTime() - now.getTime() <= 10 * 60_000);
  const next = calls.filter((b) => end(b) > now);
  const week = VISITS.slice(-7), visits = week.reduce((n, v) => n + v, 0);
  const money = useSaved("money", MONEY)[0];
  const stats = [
    ["Earned in October", rupees(earned(money, "2026-10")), "Sample figure", "/wallet"],
    ["Upcoming calls", String(next.length), next[0] ? `Next: ${dateLabel(start(next[0]))}` : "None booked", "/bookings"],
    ["New requests", String(requests), requests ? "Waiting for you" : "All answered", "/bookings"],
    ["Page visits", visits.toLocaleString("en-IN"), "Sample figure, 7 days", "/analytics"],
  ];
  const live = !!call && now >= start(call);

  useEffect(() => {
    if (!remind) return;
    const t = setTimeout(() => { setRemind(false); setHidden(null); setMoment("live"); }, 5000);
    return () => clearTimeout(t);
  }, [remind, setMoment]);

  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-16 pt-8 lg:pl-[34px] lg:pr-10">
      <h1 className="text-[24px] font-semibold leading-8">Good afternoon, {name || "there"}</h1>
      <p className="mt-[22px] text-[14px] leading-5 text-muted">Here’s what’s happening with your page today.</p>
      {/* The design leaves these blocks grey. They keep the same size and hold real bookings plus sample totals. */}
      <div className="mt-[23px] grid grid-cols-2 gap-4 xl:grid-cols-4">{stats.map(([label, value, note, href]) => <Link key={label} href={href} className="h-[110px] rounded-[14px] border border-line p-4 hover:border-[#c0bebc] sm:p-5"><p className="truncate text-[13px] leading-4 text-muted">{label}</p><p className="mt-[6px] text-[22px] font-semibold leading-7 tracking-[-0.02em]">{value}</p><p className="mt-px truncate text-[12px] leading-4 text-muted">{note}</p></Link>)}</div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className={box}><div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold">Next calls</h2><Link href="/bookings" className="text-[13px] font-medium underline underline-offset-2">See all</Link></div>
          {next.length ? <ul className="mt-3 divide-y divide-line">{next.slice(0, 4).map((b) => <li key={b.id} className="flex h-[72px] items-center gap-3"><Face name={b.name} photo={photoOf(b.id)} /><span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{b.name}</span><span className="block text-[13px] text-muted">{callLabel(b)}</span></span><span className="text-right text-[13px]"><span className="block font-medium">{dateLabel(start(b))}</span><span className="text-muted">{time(start(b))}</span></span></li>)}</ul>
            : <p className="mt-4 text-[14px] leading-5 text-muted">No calls coming up. <Link href="/bookings/availability" className="font-medium text-ink underline underline-offset-2">Open more hours</Link> to get booked.</p>}
        </section>
        <section className={`${box} flex flex-col`}><div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold">Page visits, last 7 days</h2><Link href="/analytics" className="text-[13px] font-medium underline underline-offset-2">Details</Link></div>
          <ul className="mt-5 grid min-h-0 flex-1 grid-cols-7 gap-2 text-center text-[12px]">{week.map((v, i) => <li key={i} className="flex min-h-0 flex-col items-center justify-end"><span className="mb-1 tabular-nums">{v}</span><span className="w-full max-w-9 rounded-t-[4px] bg-brand" style={{ height: `${(v / 500) * 100}%` }} aria-hidden="true" /><span className="mt-2 text-muted">{dateOnlyLabel(visitDate(VISITS.length - 7 + i), { weekday: "short" })}</span></li>)}</ul>
        </section>
      </div>
      {call && hidden !== moment && (
        <section role="alert" className="animate-pop fixed left-4 right-4 top-[72px] z-20 rounded-[14px] border border-line bg-white p-4 shadow-pop sm:left-auto sm:w-[359px] lg:right-6 lg:top-6">
          <div className="flex gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-soft text-[14px] font-semibold text-body">{call.name[0]}</span>
            <div className="min-w-0 flex-1"><p className={`flex items-center gap-[6px] text-[11px] font-semibold leading-4 ${live ? "text-[#c9302f]" : "text-muted"}`}>{live && <span className="size-2 rounded-full bg-[#dc4446]" />}{live ? "LIVE NOW" : `STARTS IN ${duration(start(call).getTime() - now.getTime()).toUpperCase()}`}</p>
              <h2 className="mt-[2px] text-[15px] font-semibold leading-5">{live ? `${firstName(call.name)} is waiting — your call has started` : `Your call with ${firstName(call.name)} is coming up`}</h2><p className="mt-[3px] text-[12px] leading-4 text-muted">{call.name} · {callLabel(call)}</p></div>
            <button type="button" onClick={() => setHidden(moment)} aria-label="Close" className="h-5 text-muted"><Icon name="close" size={13} /></button></div>
          <div className="mt-3 grid grid-cols-2 items-start gap-2"><Btn look="line" onClick={() => { setHidden(moment); if (!live) { setRemind(true); toast("We’ll remind you · in this demo, 5 minutes pass in 5 seconds"); } }} className="h-[35px] rounded-[10px] text-[13px]">{live ? "Dismiss" : "Remind me in 5 min"}</Btn><Btn look={live ? "red" : "dark"} onClick={() => setLobby(true)} className="h-[33px] rounded-[10px] text-[13px]"><Icon name="video" size={15} />{live ? "Join now" : "Open lobby"}</Btn></div>
        </section>
      )}
      {lobby && call && <LobbyDialog b={call} onClose={() => setLobby(false)} />}
    </main>
  );
}
