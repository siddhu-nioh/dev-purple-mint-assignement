"use client";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { api, messageOf } from "@/frontend/api";
import { Icon } from "@/frontend/components/Icon";
import type { Profile } from "@/shared/types";

const COLORS = [["purple", "Purple", "#5b2eff"], ["charcoal", "Charcoal", "#000000"], ["orange", "Orange", "#ff4d00"], ["red", "Red", "#e8281f"]] as const;
const FONTS = [["geist", "Geist", "var(--font-geist-sans)"], ["figtree", "Figtree", "var(--font-figtree)"], ["dm-sans", "DM Sans", "var(--font-dm-sans)"], ["urbanist", "Urbanist", "var(--font-urbanist)"]] as const;

const Tile = ({ className = "", more }: { className?: string; more?: boolean }) => <span className={`flex items-center justify-center ${more ? "bg-[#52514e] text-[14px] font-semibold text-white" : "bg-[#d0cfca] text-body"} ${className}`}>{more ? "+3" : <Icon name="image" size={11} weight={1.8} />}</span>;
const Plan = ({ name, price, text }: { name: string; price: string; text: string }) => (
  <div className="mt-2 rounded-[8px] border border-line bg-beige px-[11px] pb-[10px] pt-[8px]"><p className="text-[9px] font-medium leading-[14px]">{name}</p><p className="text-[12.500px] font-semibold leading-[17px]">{price} <span className="text-[7.500px] font-normal text-muted">/mo</span></p><p className="mt-px text-[7.500px] leading-[13px] text-muted">{text}</p><span className="mt-[3px] flex h-[27px] items-center justify-center rounded-[4px] bg-[var(--site)] text-[9px] font-medium text-white">Subscribe</span></div>
);

/** A small, non-interactive picture of the creator's public page. */
function Site({ name, avatar, sample }: { name: string; avatar: string | null; sample: boolean }) {
  return (
    <div aria-label="Preview of your website" role="img" className="relative h-[718px] overflow-hidden bg-white pr-2 text-body">
      <span className="absolute inset-y-0 right-0 w-2 bg-[#d9d9d9]"><span className="absolute left-[1px] top-[5px] h-[51px] w-[6px] rounded-full bg-[#85848c]" /></span>
      <div className="flex h-[39px] items-center border-b border-line px-[21px] text-[9px] font-medium"><span className="border-b border-ink pb-[2px]">Home</span><span className="ml-[18px] pb-[2px] text-muted">Exclusive</span><span className="ml-auto mr-[13px]">Log In</span><span className="flex h-[27px] w-[45px] items-center justify-center rounded-[4px] bg-[var(--site)] text-white">Join</span><span className="ml-[9px] flex size-[19px] items-center justify-center rounded-full bg-[#fafaf9]"><Icon name="send" size={9} weight={1.8} /></span></div>
      <div className="grid grid-cols-[211px_302px_165px] gap-x-[12.500px] pl-[43px] pt-7">
        <div>
          <div className="h-[341px] overflow-hidden rounded-[12px] bg-beige text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site-cover.png" alt="" className="h-[220px] w-full rounded-[12px] object-cover object-top" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {avatar || sample ? <img src={avatar ?? "/site-avatar.png"} alt="" className="relative mx-auto -mt-[30px] size-[60px] rounded-full border-[1.500px] border-[var(--site)] object-cover" /> : <span className="relative mx-auto -mt-[30px] flex size-[60px] items-center justify-center rounded-full border-[1.500px] border-[var(--site)] bg-soft text-[20px] font-semibold">{name[0]}</span>}
            <p className="mt-1 flex items-center justify-center gap-1 truncate px-2 text-[13px] font-semibold leading-[17px]">{name}<Icon name="check" size={7} weight={3} className="rounded-full border border-body p-[0.5px]" /></p>
            <p className="mt-2 px-3 text-[7.400px] leading-[10px] text-muted">Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time <b className="font-semibold text-[var(--site)]">see more</b></p>
            <div className="mt-[7px] grid grid-cols-2 gap-[6px] px-3 text-[9px] font-medium"><span className="flex h-[27px] items-center justify-center rounded-[4px] bg-[var(--site)] text-white">Send Enquiry</span><span className="flex h-[27px] items-center justify-center gap-[5px] rounded-[6px] border border-line bg-white">Connect<Icon name="down" size={7} weight={2} /></span></div>
          </div>
          <div className="mt-[14px] h-[79px] overflow-hidden rounded-[8px] bg-beige pl-[7px] pt-[6px]"><p className="text-[10px] font-medium leading-[14px]">Highlights</p><div className="mt-[9px] flex gap-[4px]">{["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((h) => <span key={h} className="w-[33.300px] shrink-0 text-center text-[5.500px] leading-[11px]"><span className="checker block size-[33.300px] rounded-[9px]" />{h}</span>)}</div></div>
        </div>
        <div>
          <div className="flex gap-[6px] text-[7.800px] font-medium"><span className="flex h-[21px] items-center rounded-full bg-body px-[9px] text-white">All</span><span className="flex h-[21px] items-center rounded-full border border-line px-2 text-muted">Members Only</span><span className="flex h-[21px] items-center rounded-full border border-line px-2 text-muted">Public</span></div>
          <p className="mt-[7px] text-[8.500px] font-medium leading-3">Recent</p>
          <p className="mt-[9px] flex items-center gap-[2px] text-[7.500px] leading-3 text-muted"><Icon name="pin" size={8} weight={2} /><span className="font-medium">Pinned</span><span className="ml-[3px]">1h ago</span></p>
          <div className="mt-[6px] grid h-[187px] grid-cols-[175px_1fr_1fr] grid-rows-2 gap-[2px] overflow-hidden rounded-[8px]"><Tile className="row-span-2" /><Tile /><Tile /><Tile /><Tile more /></div>
          <p className="mt-[6px] border-b border-line pb-[11px] text-[8.700px] leading-[13px]">Sunday market haul + what’s in my studio bag this week</p>
          <p className="mt-2 text-[7.500px] leading-3 text-muted">2h ago</p>
          <p className="mt-[5px] text-[8.700px] leading-[11px]">Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the…</p>
          <p className="mt-[3px] border-b border-line pb-[10px] text-[7.500px] font-medium leading-3 text-ink">see more</p>
          <p className="mt-2 text-[7.500px] leading-3 text-muted">5h ago</p>
          <div className="mt-[3px] grid h-[187px] grid-cols-[175px_1fr] grid-rows-2 gap-[2px] overflow-hidden rounded-[8px]"><Tile className="row-span-2" /><Tile /><Tile /></div>
          <p className="mt-2 border-b border-line pb-[11px] text-[8.700px] leading-[13px]">Studio shoot</p>
          <p className="mt-2 text-[7.500px] leading-3 text-muted">18h ago</p>
        </div>
        <div>
          <div className="relative h-[154px] overflow-hidden rounded-[12px] bg-[linear-gradient(150deg,var(--site)_8%,#1f1a33_72%)] p-[11px] text-white"><span className="absolute -right-[45px] -top-[45px] size-[122px] rounded-full bg-white/10" /><span className="flex h-[13px] w-fit items-center gap-[3px] rounded-[4px] bg-white/20 px-[5px] text-[6px] font-medium"><span className="size-[3px] rounded-full bg-[#ff6b5e]" />UPCOMING EVENT</span><p className="mt-[51px] text-[11.300px] font-medium leading-[14px]">Live Q&amp;A: Building a<br />Slow Morning Routine</p><p className="mt-[3px] text-[6.500px] leading-[9px] text-white/70">Sun, Aug 24, 7:00 PM</p><span className="mt-[2px] flex h-[19px] w-[65px] items-center justify-center rounded-[5px] bg-white text-[7.500px] font-medium text-body">Set Reminder</span></div>
          <div className="mt-[4px] flex justify-center gap-[3px]"><span className="h-[4px] w-[9px] rounded-full bg-body" /><span className="size-[4px] rounded-full bg-line" /><span className="size-[4px] rounded-full bg-line" /></div>
          <p className="mt-[13px] flex items-center justify-between text-[10px] font-medium leading-[14px]">Subscriptions<span className="text-[7.500px] text-ink">View all ›</span></p>
          <Plan name="Community" price="₹199" text="Community posts & Lives" /><Plan name="Inner Circle" price="₹599" text="Everything + 1:1 access" />
        </div>
      </div>
    </div>
  );
}

export function WebsitePreview({ profile, sample, ready }: { profile: Profile; sample: boolean; ready: boolean }) {
  const router = useRouter();
  const [color, setColor] = useState(profile.theme.color);
  const [font, setFont] = useState(profile.theme.font);
  const [busy, setBusy] = useState<"build" | "skip" | null>(null);
  const [error, setError] = useState("");
  const card = "rounded-2xl border border-line bg-white shadow-[0_2px_8px_rgb(24_23_29/0.04)]";
  const go = async (how: "build" | "skip") => {
    setBusy(how); setError("");
    try {
      if (how === "build") await api("profile", "PATCH", { color, font });
      router.push(ready ? "/home" : "/bookings/intro"); router.refresh();
    } catch (e) { setError(messageOf(e)); setBusy(null); }
  };
  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-10 pt-10 font-inter xl:pb-4 xl:pl-12 xl:pr-[57px]">
      <h1 className="text-center text-[28px] font-bold leading-9 text-body sm:text-[30px]">Here&apos;s your website</h1>
      <p className="mt-[3px] text-center text-[15px] leading-5 text-muted">Preview and customize the look — you can always change this later.</p>
      <div className="mt-[41px] grid gap-6 xl:grid-cols-[799px_512px]">
        <div className="min-w-0">
          <div className="w-fit max-w-full overflow-x-auto rounded-2xl border border-line shadow-[0_6px_16px_rgb(24_23_29/0.08)]" tabIndex={0} aria-label="Website preview, scroll sideways on small screens">
            <div className="w-[797px]" style={{ "--site": COLORS.find((c) => c[0] === color)?.[2], fontFamily: FONTS.find((f) => f[0] === font)?.[2] } as CSSProperties}>
              <div className="flex h-[43px] items-center gap-2 bg-beige pl-[15px]">{[1, 2, 3].map((n) => <span key={n} className="size-2 rounded-full bg-[#d0cfca]" />)}<span className="flex h-[25px] items-center rounded-full bg-white px-3 font-inter text-[13px] text-muted">creators.app/{profile.username || "you"}</span></div>
              <Site name={sample ? "Maya Chen" : `${profile.firstName} ${profile.lastName}`.trim() || "Your name"} avatar={sample ? null : profile.avatar ?? null} sample={sample} />
            </div>
          </div>
        </div>
        <div className="xl:pt-1">
          <section className={`${card} px-5 pb-6 pt-[27px] text-body sm:px-7 xl:h-[573px]`}>
            <h2 className="text-[20px] font-bold leading-7">Make it yours</h2><p className="mt-[21px] text-[13.500px] leading-[18px] text-muted">Pick a look for your site. You can change this anytime.</p>
            <p id="c-label" className="mt-[22px] text-[13px] font-medium leading-[18px] text-muted">Color</p>
            <div role="radiogroup" aria-labelledby="c-label" className="mt-[23px] flex gap-4">{COLORS.map(([id, label, hex]) => <button key={id} type="button" role="radio" aria-checked={color === id} onClick={() => setColor(id)} className="w-12 text-center text-[11px] leading-4 text-muted"><span className={`flex size-12 items-center justify-center rounded-full border-2 ${color === id ? "border-ink" : "border-transparent"}`}><span className="size-9 rounded-full" style={{ background: hex }} /></span><span className="mt-[5px] block">{label}</span></button>)}</div>
            <p id="f-label" className="mt-[21px] text-[13px] font-medium leading-[18px] text-muted">Font</p>
            <div role="radiogroup" aria-labelledby="f-label" className="mt-[23px] space-y-[11px]">{FONTS.map(([id, label, family]) => <button key={id} type="button" role="radio" aria-checked={font === id} onClick={() => setFont(id)} className={`flex h-11 w-full items-center gap-3 rounded-[10px] bg-beige px-[14px] text-[13px] ${font === id ? "border-2 border-ink" : "border border-line"}`}><span className="text-[18px]" style={{ fontFamily: family }}>Aa</span>{label}</button>)}</div>
          </section>
          <ul className={`${card} mt-[14px] space-y-[21px] px-5 pb-[30px] pt-[27px] text-[16px] leading-[22px] text-muted sm:px-7`}>{([["image", "Post exclusive content for your subscribers"], ["card", "Sell memberships & one-off unlocks"], ["link", "Replace every other bio link with this one"]] as const).map(([i, t]) => <li key={i} className="flex items-center gap-[14px]"><Icon name={i} size={18} className="shrink-0 text-ink" />{t}</li>)}</ul>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 text-[14px] text-danger">{error}</p>}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row xl:mt-[42px]"><button type="button" disabled={!!busy} onClick={() => void go("build")} className="h-16 rounded-lg bg-brand px-[21px] text-[16px] text-white disabled:opacity-70 sm:w-[278px]">{busy === "build" ? "Saving…" : "Complete Building the Website"}</button><button type="button" disabled={!!busy} onClick={() => void go("skip")} className="h-16 rounded-lg border border-line bg-[#fafaf9] text-[16px] text-body disabled:opacity-70 sm:w-[217px]">Skip to Dashboard</button></div>
    </main>
  );
}
