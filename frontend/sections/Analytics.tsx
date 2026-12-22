"use client";
import { useState } from "react";
import { POSTS, VISITS } from "@/frontend/sample/data";
import { card, Page, shortDate, Stat, Tabs } from "./parts";
import { VisitsChart } from "./VisitsChart";

const SOURCES = [["Instagram", 46], ["YouTube", 24], ["Direct link", 17], ["WhatsApp", 9], ["Other", 4]] as const;
const sum = (a: number[]) => a.reduce((n, v) => n + v, 0);

export function Analytics() {
  const [range, setRange] = useState<"7" | "30">("30");
  const days = Number(range), visits = sum(VISITS.slice(-days));
  const calls = days === 7 ? 3 : 9, members = days === 7 ? 11 : 38;
  const best = Math.max(...VISITS.slice(-days));
  const posts = POSTS.filter((p) => p.views).sort((a, b) => b.views! - a.views!);
  return (
    <Page title="Analytics" sub="See who visits your page and what they do next." action={<Tabs label="Time range" value={range} onChange={setRange} items={[["7", "7 days"], ["30", "30 days"]]} />}>
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Page visits" value={visits.toLocaleString("en-IN")} note={`About ${Math.round(visits / days)} a day`} />
        <Stat label="Best day" value={best.toLocaleString("en-IN")} note="Visits in one day" />
        <Stat label="Calls booked" value={String(calls)} note={`${((calls / visits) * 100).toFixed(2)}% of visits`} />
        <Stat label="New members" value={String(members)} note={`${((members / visits) * 100).toFixed(2)}% of visits`} />
      </div>
      <section className={`${card} mt-5 p-4 sm:p-6`}><h2 className="mb-5 text-[16px] font-semibold">Page visits</h2><VisitsChart days={days} /></section>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className={`${card} p-5 sm:p-6`}><h2 className="text-[16px] font-semibold">Where visitors come from</h2><p className="mt-1 text-[13px] text-muted">Share of visits, last 30 days</p>
          <ul className="mt-5 space-y-4 text-[14px]">{SOURCES.map(([n, v]) => <li key={n} className="grid grid-cols-[90px_1fr_40px] items-center gap-3"><span>{n}</span><span className="h-3" aria-hidden="true"><span className="block h-full rounded-r-[4px] bg-brand" style={{ width: `${(v / 46) * 100}%` }} /></span><span className="text-right tabular-nums">{v}%</span></li>)}</ul></section>
        <section className={`${card} p-5 sm:p-6`}><h2 className="text-[16px] font-semibold">Most viewed posts</h2>
          <ul className="mt-4 divide-y divide-line">{posts.map((p) => <li key={p.id} className="flex items-center gap-4 py-3"><img src={`/photos/${p.photo}.webp`} alt="" className="size-14 shrink-0 rounded-[10px] object-cover" /><span className="min-w-0 flex-1 text-[14px] leading-5"><span className="line-clamp-2">{p.caption}</span><span className="text-[12px] text-muted">{shortDate(p.date)}</span></span><span className="text-right text-[14px] font-semibold tabular-nums">{p.views!.toLocaleString("en-IN")}<span className="block text-[12px] font-normal text-muted">views</span></span></li>)}</ul></section>
      </div>
    </Page>
  );
}
