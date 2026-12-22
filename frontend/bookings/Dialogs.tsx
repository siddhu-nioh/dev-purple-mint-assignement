"use client";
import { useState, type ReactNode } from "react";
import { Icon } from "@/frontend/components/Icon";
import { Btn, CloseButton, Overlay } from "@/frontend/components/ui";
import { callLabel, dateLabel, firstName, rupees, start, time } from "@/frontend/format";
import type { Booking } from "@/shared/types";

export function Dialog({ title, sub, onClose, children, width = "max-w-[560px]" }: { title: string; sub?: string; onClose: () => void; children: ReactNode; width?: string }) {
  return (
    <Overlay label={title} onClose={onClose} className={`w-full ${width} rounded-[18px] bg-white p-5 shadow-pop sm:p-7`}>
      <div className="flex items-center justify-between gap-3"><div><h2 className="text-[20px] font-semibold leading-[25px]">{title}</h2>{sub && <p className="mt-[3px] text-[13px] leading-[18px] text-muted">{sub}</p>}</div><CloseButton onClick={onClose} className="-mr-2" /></div>
      {children}
    </Overlay>
  );
}

const Chips = ({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) => (
  <div role="radiogroup" aria-label="Reason" className="mt-2 flex flex-wrap gap-x-2 gap-y-[8px]">
    {options.map((o) => <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)} className={`h-[33px] rounded-full border px-3 text-[13px] font-medium ${value === o ? "border-ink bg-ink text-white" : "border-line text-body hover:bg-soft"}`}>{o}</button>)}
  </div>
);

function Note({ label, help, placeholder, value, onChange }: { label: string; help: string; placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <>
      <label htmlFor="note" className="mt-[18px] block text-[13px] font-semibold leading-[18px] text-body">{label} <span className="ml-1 font-normal text-faint">(optional)</span></label>
      <p className="mt-[6px] text-[12px] leading-[15px] text-muted">{help}</p>
      <div className="relative mt-[7px]"><textarea id="note" autoFocus rows={2} maxLength={300} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="block h-[91px] w-full resize-none rounded-[10px] border-[1.500px] border-line px-[18px] pb-7 pt-[13px] text-[14px] leading-[21px] text-body outline-none placeholder:text-[#a09fa8] focus:border-ink" /><span className="absolute bottom-[11px] right-4 text-[12px] leading-4 text-faint">{value.length} / 300</span></div>
    </>
  );
}

export function DeclineDialog({ b, busy, onClose, onSubmit }: { b: Booking; busy: boolean; onClose: () => void; onSubmit: (reason: string, note: string) => void }) {
  const [reason, setReason] = useState("I’m not available then");
  const [note, setNote] = useState("");
  const [link, setLink] = useState(true);
  const first = firstName(b.name);
  return (
    <Dialog title={`Decline ${first}’s request?`} sub={`${dateLabel(start(b))} · ${time(start(b))} · ${callLabel(b)} · ${rupees(b.price)}`} onClose={onClose}>
      <p className="mt-[17px] text-[13px] font-semibold leading-[18px] text-body">Reason</p>
      <Chips options={["I’m not available then", "Not something I offer", "Fully booked this week", "Other"]} value={reason} onChange={setReason} />
      <Note label={`Message for ${first}`} help={`${first} will see this. A short note on why helps.`} placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`} value={note} onChange={setNote} />
      <label className="mt-[17px] flex cursor-pointer gap-[10px]"><input type="checkbox" checked={link} onChange={(e) => setLink(e.target.checked)} className="peer sr-only" /><span className="mt-[1px] flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border border-[#c9c7d0] text-transparent peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand"><Icon name="check" size={11} weight={2} /></span><span><span className="block text-[14px] font-medium leading-5">Send my booking link so {first} can pick another time</span><span className="block text-[12.500px] leading-[17px] text-muted">They’ll see your open times for the next 30 days.</span></span></label>
      <p className="mt-[17px] flex min-h-[37px] items-center gap-2 rounded-[10px] bg-soft px-[13px] py-2 text-[12.500px] text-body"><Icon name="wallet" size={13} />{first} gets {first === "Priya" ? "her" : "the"} {rupees(b.price)} back automatically. The slot opens up for others.</p>
      <div className="mt-[18px] flex justify-end gap-[10px]"><Btn look="line" onClick={onClose} disabled={busy} className="h-[42px] rounded-[10px] px-[18px] text-[14px]">Cancel</Btn><Btn look="red" busy={busy} onClick={() => onSubmit(reason, note.trim())} className="h-10 rounded-[10px] px-[18px] text-[14px]">Decline request</Btn></div>
    </Dialog>
  );
}

export function CancelDialog({ calls, busy, onClose, onSubmit }: { calls: Booking[]; busy: boolean; onClose: () => void; onSubmit: (calls: Booking[], reason: string, note: string) => void }) {
  const [reason, setReason] = useState("Something came up");
  const [note, setNote] = useState("");
  const one = calls.length === 1 ? calls[0] : null;
  return (
    <Dialog title={one ? `Cancel your call with ${firstName(one.name)}?` : `Cancel all ${calls.length} upcoming calls?`} sub={one ? `${dateLabel(start(one))} · ${time(start(one))} · ${callLabel(one)}` : calls.map((c) => firstName(c.name)).join(", ")} onClose={onClose}>
      <p className="mt-[17px] text-[13px] font-semibold text-body">Reason</p>
      <Chips options={["Something came up", "I’m unwell", "Booked by mistake", "Other"]} value={reason} onChange={setReason} />
      <Note label={one ? `Message for ${firstName(one.name)}` : "Message for everyone"} help="They will see this. A short note on why helps." placeholder="e.g. “So sorry, something came up — please pick another time.”" value={note} onChange={setNote} />
      <p className="mt-[17px] flex min-h-[37px] items-center gap-2 rounded-[10px] bg-soft px-[13px] py-2 text-[12.500px] text-body"><Icon name="wallet" size={13} />Payments go back automatically, with your booking link to pick another time.</p>
      <div className="mt-[18px] flex justify-end gap-[10px]"><Btn look="line" onClick={onClose} disabled={busy} className="h-[42px] rounded-[10px] px-[18px] text-[14px]">Keep {one ? "call" : "calls"}</Btn><Btn look="red" busy={busy} onClick={() => onSubmit(calls, reason, note.trim())} className="h-10 rounded-[10px] px-[18px] text-[14px]">Cancel {one ? "call" : "all calls"}</Btn></div>
    </Dialog>
  );
}

export function LobbyDialog({ b, onClose }: { b: Booking; onClose: () => void }) {
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(b.kind === "video");
  const [joined, setJoined] = useState(false);
  const first = firstName(b.name);
  return (
    <Dialog title={joined ? `In your call with ${first}` : `Lobby · call with ${first}`} sub={`${time(start(b))} · ${callLabel(b)}`} onClose={onClose}>
      <div className="mt-5 flex aspect-video flex-col items-center justify-center gap-3 rounded-xl bg-ink text-white"><span className="flex size-16 items-center justify-center rounded-full bg-[#2e2d34] text-[22px] font-semibold">{joined ? first[0] : "You"}</span><p className="px-4 text-center text-[13px] text-[#c8c7d0]">{joined ? "Demo call. Real video isn’t part of this project." : cam ? "Camera on (preview only)" : "Camera off"}</p></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{([["Mic", mic, setMic], ["Camera", cam, setCam]] as const).map(([n, on, set]) => <button key={n} type="button" role="switch" aria-checked={on} onClick={() => set(!on)} className={`h-10 rounded-[10px] border px-4 text-[13px] font-medium ${on ? "border-ink" : "border-line text-muted"}`}>{n} {on ? "on" : "off"}</button>)}</div>
        {joined ? <Btn look="red" onClick={onClose} className="h-10 rounded-[10px] px-5 text-[14px]">Leave call</Btn> : <Btn onClick={() => setJoined(true)} className="h-10 rounded-[10px] px-5 text-[14px]"><Icon name="video" size={14} />Join call</Btn>}
      </div>
    </Dialog>
  );
}

export function PastCallsDialog({ calls, onClose }: { calls: Booking[]; onClose: () => void }) {
  return (
    <Dialog title="Past calls" sub="Calls you have finished." onClose={onClose}>
      {calls.length ? <ul className="mt-4 divide-y divide-line rounded-xl border border-line">{calls.map((b) => <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3"><div><p className="text-[14px] font-semibold">{b.name}</p><p className="text-[13px] text-muted">{dateLabel(start(b))} · {time(start(b))} · {callLabel(b)}</p></div><span className="text-[14px] font-semibold">{rupees(b.price)}</span></li>)}</ul> : <p className="mt-4 text-[13px] text-muted">No past calls yet.</p>}
    </Dialog>
  );
}

export function AiCallsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Your AI agent’s brand calls" sub="Sample summaries for the demo." onClose={onClose}>
      <ul className="mt-4 space-y-3">{[["Zomato", "Wants one reel about home-cooked weekend meals.", "Budget ₹60,000 · Late October"], ["Lenskart", "Interested in a three-story set for a new frame range.", "Budget ₹35,000 · November"]].map(([n, t, m]) => <li key={n} className="rounded-xl border border-line p-4"><p className="text-[14px] font-semibold">{n}</p><p className="mt-1 text-[13px] text-body">{t}</p><p className="mt-1 text-[12px] text-muted">{m}</p></li>)}</ul>
    </Dialog>
  );
}
