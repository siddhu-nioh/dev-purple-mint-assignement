"use client";
import { useEffect, useState } from "react";
import { LobbyDialog } from "@/frontend/bookings/Dialogs";
import { Icon } from "@/frontend/components/Icon";
import { Btn } from "@/frontend/components/ui";
import { callLabel, duration, end, firstName, start } from "@/frontend/format";
import type { Booking } from "@/shared/types";
import { useDemo } from "./Demo";

const Bar = ({ w, warm }: { w: string; warm?: boolean }) => <div className={`h-[10px] rounded-full ${warm ? "bg-[#d8d5cf]" : "bg-line"}`} style={{ width: w }} />;

export function HomeView({ name, calls }: { name: string; calls: Booking[] }) {
  const { now, moment, setMoment, toast } = useDemo();
  const [hidden, setHidden] = useState<string | null>(null);
  const [lobby, setLobby] = useState(false);
  const [remind, setRemind] = useState(false);
  const call = calls.find((b) => end(b) > now && start(b).getTime() - now.getTime() <= 10 * 60_000);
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
      {/* The design leaves this page as grey placeholder blocks. */}
      <div className="mt-[23px] grid grid-cols-2 gap-4 xl:grid-cols-4" aria-hidden="true">{[1, 2, 3, 4].map((n) => <div key={n} className="h-[110px] rounded-[14px] border border-line p-5"><Bar w="90px" warm /><div className="mt-[10px] h-[22px] w-[60px] rounded-md bg-line" /></div>)}</div>
      <div className="mt-6 grid gap-4 md:grid-cols-2" aria-hidden="true">{[1, 2].map((n) => <div key={n} className="h-[380px] space-y-3 rounded-[14px] border border-line p-5"><Bar w="64%" warm /><Bar w="44%" /><Bar w="64%" /><Bar w="44%" /><Bar w="64%" /><Bar w="44%" /></div>)}</div>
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
