"use client";
import { useState } from "react";
import { Btn } from "@/frontend/components/ui";
import { Icon } from "@/frontend/components/Icon";
import { useDemo } from "@/frontend/dashboard/Demo";
import { rupees } from "@/frontend/format";
import { OFFERS, type Offer } from "@/frontend/sample/data";
import { useSaved } from "@/frontend/sample/useSaved";
import { card, dayDate, Empty, Face, Page, Tabs } from "./parts";

export function Brands() {
  const [offers, save] = useSaved("offers", OFFERS);
  const [tab, setTab] = useState<"new" | "active">("new");
  const { toast } = useDemo();
  const list = offers.filter((o) => o.state === tab), count = (s: Offer["state"]) => offers.filter((o) => o.state === s).length;
  const edit = (id: string, f: (o: Offer) => Offer) => save((all) => all.map((o) => (o.id === id ? f(o) : o)));
  const answer = (o: Offer, state: "active" | "declined") => { edit(o.id, (x) => ({ ...x, state })); toast(state === "active" ? `${o.brand} accepted · see it under Active work` : `${o.brand} declined`, { undo: () => edit(o.id, (x) => ({ ...x, state: "new" })) }); };
  return (
    <Page title="Brands & Work" sub="Answer brand offers and keep track of what you’ve promised." action={<Tabs label="Show" value={tab} onChange={setTab} items={[["new", `New offers (${count("new")})`], ["active", `Active work (${count("active")})`]]} />}>
      <div className="mt-6 space-y-4">
        {list.map((o) => { const done = o.tasks.filter((t) => t.done).length; return (
          <article key={o.id} className={`${card} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-start gap-x-4 gap-y-3"><Face name={o.brand} size={44} /><div className="min-w-0 flex-1"><h2 className="text-[16px] font-semibold leading-6">{o.brand}</h2><p className="text-[13px] text-muted">{o.about}</p></div><div className="text-right"><p className="text-[18px] font-semibold leading-6">{rupees(o.fee)}</p><p className="text-[13px] text-muted">Due {dayDate(o.due)}</p></div></div>
            <p className="mt-4 text-[15px] leading-6 text-body">{o.ask}</p>
            {tab === "new" ? <div className="mt-5 flex gap-3"><Btn onClick={() => answer(o, "active")} className="h-10 rounded-[10px] px-5 text-[14px]">Accept</Btn><Btn look="line" onClick={() => answer(o, "declined")} className="h-10 rounded-[10px] px-5 text-[14px]">Decline</Btn></div>
              : <div className="mt-4 border-t border-line pt-4"><p className="text-[13px] text-muted">{done === o.tasks.length ? "All done. The payment is on its way." : `${done} of ${o.tasks.length} done`}</p><ul className="mt-2">{o.tasks.map((t, i) => <li key={t.text}><label className="flex min-h-10 cursor-pointer items-center gap-3 text-[14px]"><input type="checkbox" checked={t.done} onChange={() => edit(o.id, (x) => ({ ...x, tasks: x.tasks.map((y, n) => (n === i ? { ...y, done: !y.done } : y)) }))} className="size-[18px] accent-brand" /><span className={t.done ? "text-muted line-through" : ""}>{t.text}</span></label></li>)}</ul></div>}
          </article>); })}
        {!list.length && <Empty title={tab === "new" ? "No new offers" : "No active work"} text={tab === "new" ? "You’ve answered every brand. New offers will show up here." : "Accept an offer and its to-do list appears here."} />}
      </div>
      {count("declined") > 0 && <button type="button" onClick={() => save((all) => all.map((o) => (o.state === "declined" ? { ...o, state: "new" } : o)))} className="mt-5 flex items-center gap-2 text-[13px] text-muted underline underline-offset-2 hover:text-ink"><Icon name="arrowLeft" size={13} />Bring back declined offers ({count("declined")})</button>}
    </Page>
  );
}
