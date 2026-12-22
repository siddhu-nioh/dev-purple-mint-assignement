"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/frontend/components/Icon";
import { useDemo } from "@/frontend/dashboard/Demo";
import { time } from "@/frontend/format";
import { THREADS, type Thread } from "@/frontend/sample/data";
import { useSaved } from "@/frontend/sample/useSaved";
import { card, Face, field, Page } from "./parts";

export function Messages() {
  const [threads, save] = useSaved("threads", THREADS);
  const { now } = useDemo();
  const [open, setOpen] = useState<string | null>(null);
  const [find, setFind] = useState("");
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const t = threads.find((x) => x.id === (open ?? threads[0].id))!;
  const list = threads.filter((x) => `${x.name} ${x.messages.map((m) => m.text).join(" ")}`.toLowerCase().includes(find.trim().toLowerCase()));
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [t.id, t.messages.length]);
  const edit = (id: string, f: (x: Thread) => Thread) => save((all) => all.map((x) => (x.id === id ? f(x) : x)));
  const pick = (id: string) => { setOpen(id); setText(""); edit(id, (x) => ({ ...x, unread: false })); };
  const send = () => { const m = text.trim(); if (!m) return; edit(t.id, (x) => ({ ...x, unread: false, messages: [...x.messages, { me: true, text: m, at: time(now) }] })); setText(""); };
  return (
    <Page title="Messages" sub="Talk to fans, members and brands in one place.">
      <div className={`${card} mt-6 grid h-[calc(100dvh-230px)] min-h-[440px] grid-cols-1 overflow-hidden md:grid-cols-[300px_1fr]`}>
        <div className={`min-h-0 flex-col border-line md:flex md:border-r ${open ? "hidden" : "flex"}`}>
          <div className="border-b border-line p-3"><input type="search" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search messages" placeholder="Search messages" className={`${field} h-10`} /></div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {list.map((x) => { const last = x.messages[x.messages.length - 1]; return (
              <li key={x.id}><button type="button" onClick={() => pick(x.id)} aria-current={x.id === t.id ? "true" : undefined} className={`flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left hover:bg-soft ${x.id === t.id ? "md:bg-soft" : ""}`}>
                <Face name={x.name} photo={x.photo} /><span className="min-w-0 flex-1"><span className="flex justify-between gap-2 text-[14px]"><span className={x.unread ? "font-semibold" : "font-medium"}>{x.name}</span><span className="text-[12px] text-muted">{last.at}</span></span><span className={`block truncate text-[13px] ${x.unread ? "text-ink" : "text-muted"}`}>{last.me && "You: "}{last.text}</span></span>
                {x.unread && <span className="size-2 shrink-0 rounded-full bg-brand" role="img" aria-label="Unread" />}</button></li>); })}
            {!list.length && <li className="px-4 py-10 text-center text-[14px] text-muted">No messages match “{find}”.</li>}
          </ul>
        </div>
        <section aria-label={`Chat with ${t.name}`} className={`min-h-0 flex-col md:flex ${open ? "flex" : "hidden"}`}>
          <header className="flex items-center gap-3 border-b border-line px-4 py-3"><button type="button" onClick={() => setOpen(null)} aria-label="Back to messages" className="flex size-9 items-center justify-center md:hidden"><Icon name="arrowLeft" size={18} /></button><Face name={t.name} photo={t.photo} /><div><h2 className="text-[15px] font-semibold leading-5">{t.name}</h2><p className="text-[12px] text-muted">{t.tag}</p></div></header>
          <div ref={log} role="log" tabIndex={0} aria-label="Messages" className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {t.messages.map((m, i) => <div key={i} className={`flex flex-col ${m.me ? "items-end" : "items-start"}`}><p className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-[10px] text-[14px] leading-5 ${m.me ? "bg-ink text-white" : "bg-soft"}`}>{m.text}</p><span className="mt-1 text-[11px] text-muted">{m.at}</span></div>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-line p-3"><input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} aria-label={`Message ${t.name}`} placeholder="Write a message" className={`${field} h-11`} /><button type="submit" disabled={!text.trim()} aria-label="Send" className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-ink text-white disabled:bg-[#e6e6e8] disabled:text-[#8b8a93]"><Icon name="send" size={17} /></button></form>
        </section>
      </div>
    </Page>
  );
}
