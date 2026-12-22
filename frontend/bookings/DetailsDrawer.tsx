"use client";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/frontend/components/Icon";
import { Btn, CloseButton, Overlay } from "@/frontend/components/ui";
import { callLabel, dateLabel, firstName, kindName, rupees, start, timeRange } from "@/frontend/format";
import type { Booking } from "@/shared/types";
import { RespondPill } from "./BookingsView";

const Row = ({ icon, label, value, children }: { icon: IconName; label: string; value: string; children?: ReactNode }) => (
  <div className="flex gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-soft"><Icon name={icon} size={15} /></span>
    <div className="min-w-0"><dt className="text-[12px] leading-4 text-muted">{label}</dt><dd className="mt-[2px] text-[14px] font-semibold leading-[18px]">{value}</dd>{children && <p className="mt-[3px] text-[12px] leading-[17px] text-faint">{children}</p>}</div>
  </div>
);

export function DetailsDrawer({ b, busy, onClose, onAccept, onDecline, onCancel }: { b: Booking; busy: boolean; onClose: () => void; onAccept: () => void; onDecline: () => void; onCancel: () => void }) {
  const first = firstName(b.name), asked = b.status === "requested";
  return (
    <Overlay side label={`${b.name}, booking details`} onClose={onClose} dim="bg-black/20" className="flex min-h-screen w-full max-w-[500px] flex-col bg-white px-5 pb-7 pt-7 shadow-pop sm:rounded-l-2xl sm:px-7">
      <div className="flex gap-[14px] border-b border-line pb-5">
        <span className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-soft text-[18px] font-semibold text-body">{b.name[0]}</span>
        <div className="min-w-0 flex-1"><h2 className="text-[18px] font-semibold leading-6">{b.name}</h2><p className="mt-1 text-[13px] leading-[18px] text-muted">{b.handle} · Fan since {b.fanSince}</p>
          <div className="mt-1 flex flex-wrap gap-[6px]"><span className="flex h-[22px] items-center rounded-full bg-soft px-[10px] text-[11.500px] font-medium text-body">{b.history}</span>{asked && <RespondPill b={b} />}</div></div>
        <CloseButton onClick={onClose} className="-mr-2 -mt-1" />
      </div>
      <dl className="mt-5 space-y-[17px]">
        <Row icon={b.kind === "video" ? "video" : "phone"} label="Call" value={callLabel(b).replace(" ·", " call ·")} />
        <Row icon="calendar" label="When" value={`${dateLabel(start(b))} · ${timeRange(b)} IST`}>{asked && b.otherRequests > 0 && `${b.otherRequests} other request for this time — the first one you accept gets the slot`}</Row>
        {b.price > 0 && <Row icon="wallet" label="Payment" value={`${rupees(b.price)} paid`}>{asked ? `Held safely until you accept. Refunded to ${first} automatically if you decline.` : `Paid out after the call. Refunded to ${first} if you cancel.`}</Row>}
      </dl>
      <div className="mt-5 rounded-xl bg-soft p-4"><h3 className="text-[12.500px] font-semibold leading-3 text-muted">Message from {first}</h3><p className="mt-[10px] text-[14px] leading-[21px] text-body">“{b.message}”</p></div>
      <div className="mt-auto pt-6"><div className="flex justify-end gap-[10px] border-t border-line pt-[17px]">
        {asked ? <><Btn look="redLine" onClick={onDecline} disabled={busy} className="h-[42px] rounded-[10px] px-[19px] text-[14px]">Decline</Btn><Btn onClick={onAccept} busy={busy} className="h-10 rounded-[10px] px-[18px] text-[14px]">Accept</Btn></>
          : b.status === "upcoming" && <Btn look="redLine" onClick={onCancel} className="h-[42px] rounded-[10px] px-[19px] text-[14px]">Cancel {kindName(b).toLowerCase()} call</Btn>}
      </div></div>
    </Overlay>
  );
}
