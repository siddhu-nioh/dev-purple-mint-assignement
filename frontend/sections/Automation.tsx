"use client";
import { useState } from "react";
import { Icon } from "@/frontend/components/Icon";
import { Btn, CloseButton, Overlay } from "@/frontend/components/ui";
import { useDemo } from "@/frontend/dashboard/Demo";
import { RULES, type Rule } from "@/frontend/sample/data";
import { useSaved } from "@/frontend/sample/useSaved";
import { card, Empty, field, Page, Switch } from "./parts";

export function Automation() {
  const [rules, save] = useSaved("rules", RULES);
  const [form, setForm] = useState<{ id: string | null; word: string; reply: string } | null>(null);
  const [error, setError] = useState("");
  const { toast } = useDemo();
  const show = (r?: Rule) => { setError(""); setForm(r ? { id: r.id, word: r.word, reply: r.reply } : { id: null, word: "", reply: "" }); };
  const submit = () => {
    if (!form) return;
    const word = form.word.trim().toUpperCase(), reply = form.reply.trim();
    if (!/^[\p{L}\p{N}]{2,20}$/u.test(word)) return setError("Use one word, 2 to 20 letters or numbers.");
    if (rules.some((r) => r.word === word && r.id !== form.id)) return setError(`You already have a reply for ${word}.`);
    if (!reply) return setError("Write the reply people will get.");
    save((all) => (form.id ? all.map((r) => (r.id === form.id ? { ...r, word, reply } : r)) : [{ id: `r${Date.now()}`, word, reply, on: true, sent: 0 }, ...all]));
    setForm(null); toast(form.id ? "Reply saved" : `Reply for ${word} is on`);
  };
  const remove = (r: Rule) => { const at = rules.indexOf(r); save((all) => all.filter((x) => x.id !== r.id)); toast(`Reply for ${r.word} deleted`, { undo: () => save((all) => [...all.slice(0, at), r, ...all.slice(at)]) }); };
  return (
    <Page title="DM Automation" sub="When someone sends you a keyword, they get your reply straight away." action={<Btn onClick={() => show()} className="h-10 rounded-[10px] px-4 text-[14px]"><Icon name="plus" size={15} />New reply</Btn>}>
      <ul className="mt-6 space-y-4">{rules.map((r) => (
        <li key={r.id} className={`${card} p-5 sm:p-6`}>
          <div className="flex items-center gap-3"><h2 className="rounded-lg bg-soft px-3 py-1 text-[14px] font-semibold">{r.word}</h2><span className="text-[13px] text-muted">{r.on ? "On" : "Off"} · sent {r.sent} times</span><span className="ml-auto"><Switch on={r.on} label={`Reply for ${r.word}`} onClick={() => save((all) => all.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)))} /></span></div>
          <p className={`mt-4 text-[15px] leading-6 ${r.on ? "text-body" : "text-muted"}`}>{r.reply}</p>
          <div className="mt-4 flex gap-5 text-[13px] font-medium"><button type="button" onClick={() => show(r)} aria-label={`Edit ${r.word}`} className="underline underline-offset-2">Edit</button><button type="button" onClick={() => remove(r)} aria-label={`Delete ${r.word}`} className="text-danger underline underline-offset-2">Delete</button></div>
        </li>))}</ul>
      {!rules.length && <Empty title="No replies yet" text="Add a keyword like CALL and write what people should get back." />}
      {form && <Overlay label={form.id ? "Edit reply" : "New reply"} onClose={() => setForm(null)} className="w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-pop">
        <div className="flex items-center justify-between"><h2 className="text-[18px] font-semibold">{form.id ? "Edit reply" : "New reply"}</h2><CloseButton onClick={() => setForm(null)} /></div>
        <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
          <label className="mt-5 block text-[13px] font-medium" htmlFor="word">Keyword</label><input id="word" value={form.word} onChange={(e) => setForm({ ...form, word: e.target.value })} placeholder="CALL" className={`${field} mt-2 h-11 uppercase placeholder:normal-case`} />
          <label className="mt-4 block text-[13px] font-medium" htmlFor="reply">Reply</label><textarea id="reply" rows={4} maxLength={300} value={form.reply} onChange={(e) => setForm({ ...form, reply: e.target.value })} className={`${field} mt-2 resize-none py-3 leading-5`} />
          {error && <p role="alert" className="mt-2 text-[13px] text-danger">{error}</p>}
          <div className="mt-5 grid grid-cols-2 gap-3"><Btn look="line" onClick={() => setForm(null)} className="h-11 rounded-[10px] text-[14px]">Cancel</Btn><Btn type="submit" className="h-11 rounded-[10px] text-[14px]">Save reply</Btn></div>
        </form></Overlay>}
    </Page>
  );
}
