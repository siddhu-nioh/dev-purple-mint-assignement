"use client";
import { useDemo } from "@/frontend/dashboard/Demo";
import { COURSES } from "@/frontend/sample/data";
import { useSaved } from "@/frontend/sample/useSaved";
import { card, Page, Stat } from "./parts";

export function Learn() {
  const [courses, save] = useSaved("courses", COURSES);
  const { toast } = useDemo();
  const finished = courses.filter((c) => c.lessons.every((l) => l.done));
  const all = courses.flatMap((c) => c.lessons);
  const toggle = (id: string, n: number) => {
    const c = courses.find((x) => x.id === id)!, last = !c.lessons[n].done && c.lessons.every((l, i) => l.done || i === n);
    save((list) => list.map((x) => (x.id === id ? { ...x, lessons: x.lessons.map((l, i) => (i === n ? { ...l, done: !l.done } : l)) } : x)));
    if (last) toast(`Course finished · you earned ${c.reward} points`);
  };
  return (
    <Page title="Learn & Earn" sub="Short courses for creators. Finish one to collect its points.">
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3"><Stat label="Points" value={String(finished.reduce((n, c) => n + c.reward, 0))} note="From finished courses" /><Stat label="Lessons done" value={`${all.filter((l) => l.done).length} of ${all.length}`} note={`${finished.length} of ${courses.length} courses finished`} /></div>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-3">{courses.map((c) => { const done = c.lessons.filter((l) => l.done).length; return (
        <article key={c.id} className={`${card} overflow-hidden`}>
          <img src={`/photos/${c.photo}.webp`} alt="" className="h-[170px] w-full object-cover" />
          <div className="p-5"><h2 className="text-[17px] font-semibold leading-6">{c.title}</h2><p className="mt-1 text-[14px] leading-5 text-muted">{c.about}</p>
            <div role="progressbar" aria-label={`${c.title} progress`} aria-valuemin={0} aria-valuemax={c.lessons.length} aria-valuenow={done} className="mt-4 h-2 rounded-full bg-line"><div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${(done / c.lessons.length) * 100}%` }} /></div>
            <p className="mt-2 text-[13px] text-muted">{done === c.lessons.length ? `Finished, ${c.reward} points earned` : `${done} of ${c.lessons.length} done, ${c.reward} points at the end`}</p>
            <ul className="mt-3 border-t border-line pt-2">{c.lessons.map((l, i) => <li key={l.title}><label className="flex min-h-11 cursor-pointer items-center gap-3 text-[14px]"><input type="checkbox" checked={l.done} onChange={() => toggle(c.id, i)} className="size-[18px] shrink-0 accent-brand" /><span className="flex-1">{l.title}</span><span className="text-[13px] text-muted">{l.min} min</span></label></li>)}</ul></div>
        </article>); })}</div>
    </Page>
  );
}
