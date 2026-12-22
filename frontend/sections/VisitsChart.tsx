"use client";
import { useState, type PointerEvent } from "react";
import { visitDate, VISITS } from "@/frontend/sample/data";
import { dayDate, shortDate } from "./parts";

const W = 720, H = 220, TOP = 12, MAX = 500;

/** One series, one axis. Hover, or focus and use the arrow keys, to read a day. */
export function VisitsChart({ days }: { days: number }) {
  const from = VISITS.length - days, data = VISITS.slice(from);
  const [at, setAt] = useState<number | null>(null);
  const x = (i: number) => (i / (data.length - 1)) * W, y = (v: number) => TOP + (1 - v / MAX) * (H - TOP);
  const line = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const move = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left) / r.width) * (data.length - 1))))); };
  const i = at !== null && at < data.length ? at : null, px = i === null ? 0 : (x(i) / W) * 100;
  const marks = [0, Math.round((data.length - 1) / 2), data.length - 1];
  return (
    <div>
      <div className="flex">
        <div className="relative w-9 shrink-0 text-[11px] text-muted" aria-hidden="true">{[500, 250, 0].map((t) => <span key={t} className="absolute right-2 -translate-y-1/2" style={{ top: `${(y(t) / H) * 100}%` }}>{t}</span>)}</div>
        <div role="slider" tabIndex={0} aria-label="Page visits by day" aria-valuemin={0} aria-valuemax={data.length - 1} aria-valuenow={i ?? data.length - 1} aria-valuetext={`${dayDate(visitDate(from + (i ?? data.length - 1)))}, ${data[i ?? data.length - 1]} visits`}
          onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onFocus={() => setAt((v) => v ?? data.length - 1)}
          onKeyDown={(e) => { const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (d) { e.preventDefault(); setAt((v) => Math.max(0, Math.min(data.length - 1, (v ?? data.length - 1) + d))); } }}
          className="relative h-[220px] min-w-0 flex-1 touch-pan-y rounded">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="size-full overflow-visible" aria-hidden="true">
            {[500, 250, 0].map((t) => <line key={t} x1="0" x2={W} y1={y(t)} y2={y(t)} stroke="#e2e0e6" vectorEffect="non-scaling-stroke" />)}
            <path d={`${line}L${W} ${H}L0 ${H}Z`} fill="#5b2eff" opacity="0.08" /><path d={line} fill="none" stroke="#5b2eff" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {i !== null && <><span className="pointer-events-none absolute inset-y-0 w-px bg-body/40" style={{ left: `${px}%` }} /><span className="pointer-events-none absolute size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand" style={{ left: `${px}%`, top: `${(y(data[i]) / H) * 100}%` }} />
            <span className="pointer-events-none absolute top-0 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-[12px] text-white" style={px > 50 ? { right: `calc(${100 - px}% + 10px)` } : { left: `calc(${px}% + 10px)` }}><b className="block text-[14px] font-semibold">{data[i]} visits</b>{dayDate(visitDate(from + i))}</span></>}
        </div>
      </div>
      <div className="ml-9 mt-2 flex justify-between text-[11px] text-muted" aria-hidden="true">{marks.map((m) => <span key={m}>{shortDate(visitDate(from + m))}</span>)}</div>
      <details className="mt-4 text-[13px]"><summary className="w-fit text-muted underline underline-offset-2">Show as a table</summary><div className="mt-3 max-h-[220px] overflow-y-auto" tabIndex={0} aria-label="Page visits table"><table className="w-full text-left"><thead><tr className="border-b border-line"><th className="py-2 font-medium">Day</th><th className="py-2 pr-3 text-right font-medium">Visits</th></tr></thead><tbody>{data.map((v, n) => <tr key={n} className="border-b border-line"><td className="py-2">{dayDate(visitDate(from + n))}</td><td className="py-2 pr-3 text-right tabular-nums">{v}</td></tr>)}</tbody></table></div></details>
    </div>
  );
}
