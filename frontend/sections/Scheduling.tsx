"use client";
import { useState } from "react";
import { Icon } from "@/frontend/components/Icon";
import { Btn, CloseButton, Overlay } from "@/frontend/components/ui";
import { useDemo } from "@/frontend/dashboard/Demo";
import { clockText, dayKey, time } from "@/frontend/format";
import { PHOTOS, POSTS, type Post } from "@/frontend/sample/data";
import { useSaved } from "@/frontend/sample/useSaved";
import { card, dayDate, Empty, field, Page, Tabs } from "./parts";

const when = (p: Post) => { const [h, m] = p.time.split(":").map(Number); return `${dayDate(p.date)}, ${clockText(h * 60 + m)}`; };

export function Scheduling() {
  const [posts, save] = useSaved("posts", POSTS);
  const { now, toast } = useDemo();
  const [tab, setTab] = useState<"next" | "live">("next");
  const [form, setForm] = useState<Post | null>(null);
  const [error, setError] = useState("");
  const today = dayKey(now);
  const next = posts.filter((p) => p.views === undefined).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const live = posts.filter((p) => p.views !== undefined).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const list = tab === "next" ? next : live;
  const show = (p?: Post) => { setError(""); setForm(p ?? { id: "", photo: "studio", caption: "", date: "2026-10-08", time: "18:00", to: "Everyone" }); };
  const submit = () => {
    if (!form) return;
    if (!form.caption.trim()) return setError("Write a caption first.");
    if (!form.date || !form.time || new Date(`${form.date}T${form.time}:00+05:30`) <= now) return setError(`Pick a time after now (${dayDate(today)}, ${time(now)}).`);
    const p = { ...form, caption: form.caption.trim(), id: form.id || `p${Date.now()}` };
    save((all) => (form.id ? all.map((x) => (x.id === p.id ? p : x)) : [...all, p]));
    setForm(null); setTab("next"); toast(`Scheduled for ${when(p)}`);
  };
  const remove = (p: Post) => { save((all) => all.filter((x) => x.id !== p.id)); toast("Post removed", { undo: () => save((all) => [...all, p]) }); };
  return (
    <Page title="Scheduling Posts" sub="Plan your posts now and let them go out on time." action={<Btn onClick={() => show()} className="h-10 rounded-[10px] px-4 text-[14px]"><Icon name="plus" size={15} />New post</Btn>}>
      <div className="mt-6"><Tabs label="Show" value={tab} onChange={setTab} items={[["next", `Scheduled (${next.length})`], ["live", `Published (${live.length})`]]} /></div>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => (
        <li key={p.id} className={`${card} flex flex-col overflow-hidden`}>
          <img src={`/photos/${p.photo}.webp`} alt="" className="h-[180px] w-full object-cover" />
          <div className="flex flex-1 flex-col p-4"><p className="flex items-center gap-2 text-[13px] text-muted"><Icon name="clock" size={13} />{when(p)}</p><h2 className="mb-4 mt-2 line-clamp-3 break-words text-[15px] font-medium leading-[22px]">{p.caption}</h2>
            <div className="mt-auto flex items-center gap-4 border-t border-line pt-3 text-[13px]"><span className="text-muted">{p.views !== undefined ? `${p.views.toLocaleString("en-IN")} views` : p.to === "Members" ? "Members only" : "Everyone"}</span>{tab === "next" && <span className="ml-auto flex gap-4 font-medium"><button type="button" onClick={() => show(p)} aria-label={`Edit post: ${p.caption}`} className="underline underline-offset-2">Edit</button><button type="button" onClick={() => remove(p)} aria-label={`Remove post: ${p.caption}`} className="text-danger underline underline-offset-2">Remove</button></span>}</div></div>
        </li>))}</ul>
      {!list.length && <Empty title="Nothing scheduled" text="Choose New post to plan your next one." />}
      {form && <Overlay label={form.id ? "Edit post" : "New post"} onClose={() => setForm(null)} className="w-full max-w-[520px] rounded-2xl bg-white p-6 shadow-pop">
        <div className="flex items-center justify-between"><h2 className="text-[18px] font-semibold">{form.id ? "Edit post" : "New post"}</h2><CloseButton onClick={() => setForm(null)} /></div>
        <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
          <fieldset className="mt-5"><legend className="text-[13px] font-medium">Photo</legend><div className="mt-2 grid grid-cols-4 gap-2">{PHOTOS.map(([id, name]) => <label key={id} className={`relative cursor-pointer overflow-hidden rounded-[10px] ring-offset-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-brand ${form.photo === id ? "ring-2 ring-brand" : ""}`}><input type="radio" name="photo" className="sr-only" checked={form.photo === id} onChange={() => setForm({ ...form, photo: id })} /><img src={`/photos/${id}.webp`} alt={name} className="aspect-[4/3] w-full object-cover" /></label>)}</div></fieldset>
          <label className="mt-4 block text-[13px] font-medium" htmlFor="caption">Caption</label><textarea id="caption" rows={3} maxLength={300} value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className={`${field} mt-2 resize-none py-3 leading-5`} />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3"><label className="text-[13px] font-medium">Date<input type="date" min={today} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={`${field} mt-2 h-11 font-normal`} /></label><label className="text-[13px] font-medium">Time<input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className={`${field} mt-2 h-11 font-normal`} /></label><label className="col-span-2 text-[13px] font-medium sm:col-span-1">Who sees it<select value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value as Post["to"] })} className={`${field} mt-2 h-11 font-normal`}><option>Everyone</option><option>Members</option></select></label></div>
          {error && <p role="alert" className="mt-3 text-[13px] text-danger">{error}</p>}
          <div className="mt-5 grid grid-cols-2 gap-3"><Btn look="line" onClick={() => setForm(null)} className="h-11 rounded-[10px] text-[14px]">Cancel</Btn><Btn type="submit" className="h-11 rounded-[10px] text-[14px]">Schedule post</Btn></div>
        </form></Overlay>}
    </Page>
  );
}
