"use client";
import Link from "next/link";
import { useState } from "react";
import { api, messageOf } from "@/frontend/api";
import { Icon } from "@/frontend/components/Icon";
import { Spinner } from "@/frontend/components/ui";

const LINKS = [["#features", "Features"], ["#how", "How it works"], ["#pricing", "Pricing"], ["#faq", "FAQ"]] as const;
export const Logo = () => <span className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em]"><span className="flex size-7 items-center justify-center rounded-lg bg-brand text-[15px] font-bold text-white" aria-hidden="true">C</span>Creators.app</span>;

/** `dashboard` is where a visitor who is already logged in continues, or null. */
export function LandingNav({ dashboard }: { dashboard: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between px-5">
        <Link href="/" aria-label="Creators.app home"><Logo /></Link>
        <nav aria-label="Main" className="hidden gap-8 text-[15px] text-muted lg:flex">{LINKS.map(([href, t]) => <a key={href} href={href} className="transition-colors hover:text-ink">{t}</a>)}</nav>
        <div className="flex items-center gap-2 text-[15px] sm:gap-5">
          {!dashboard && <Link href="/login" className="hidden font-medium hover:underline sm:block">Sign In</Link>}
          <Link href={dashboard ?? "/login"} className="hidden h-10 items-center rounded-[10px] bg-ink px-4 font-medium text-white transition-colors hover:bg-[#2c2b34] sm:flex">{dashboard ? "Dashboard" : "Join as a Creator"}</Link>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} className="flex size-11 items-center justify-center lg:hidden"><Icon name={open ? "close" : "menu"} size={20} /></button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-white px-5 pb-5 pt-2 text-[17px] lg:hidden">
          {LINKS.map(([href, t]) => <a key={href} href={href} onClick={() => setOpen(false)} className="flex h-12 items-center border-b border-line">{t}</a>)}
          <div className="mt-4 grid auto-cols-fr grid-flow-col gap-3 text-center text-[15px] font-medium sm:hidden">{!dashboard && <Link href="/login" className="rounded-[10px] border border-line py-3">Sign In</Link>}<Link href={dashboard ?? "/login"} className="rounded-[10px] bg-ink py-3 text-white">{dashboard ? "Dashboard" : "Join"}</Link></div>
        </nav>
      )}
    </header>
  );
}

/** Opens a private copy of the demo workspace, no sign-up needed. */
export function DemoButton({ className = "" }: { className?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const go = async () => {
    setBusy(true); setError("");
    try { const r = await api<{ next: string }>("auth/demo", "POST", {}); window.location.href = r.next; } catch (e) { setError(messageOf(e)); setBusy(false); }
  };
  return <span className="inline-flex flex-col gap-2"><button type="button" onClick={go} disabled={busy} className={`flex items-center justify-center gap-2 disabled:opacity-80 ${className}`}>{busy && <Spinner size={14} />}Try the live demo</button>{error && <span role="alert" className="text-[13px]">{error}</span>}</span>;
}

/** The request card in the hero really works, so visitors can feel the product straight away. */
export function HeroRequest() {
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  return (
    <div className="w-full rounded-2xl bg-white p-4 text-left text-ink shadow-pop sm:w-[330px]">
      <div className="flex items-center gap-3">
        <img src="/priya.png" alt="" width={40} height={40} className="size-10 rounded-full" />
        <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold leading-5">Priya Sharma</p><p className="text-[13px] leading-5 text-muted">Video call, 30 min</p></div>
        <p className="text-[17px] font-semibold">₹1,500</p>
      </div>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-body"><Icon name="calendar" size={14} />Thu, Oct 8, 4:00 PM</p>
      <div className="mt-3 min-h-10" aria-live="polite">
        {answer ? <p className={`animate-pop flex h-10 items-center justify-between rounded-[10px] px-3 text-[13px] font-medium ${answer === "yes" ? "bg-green-soft text-[#166b39]" : "bg-soft text-body"}`}>{answer === "yes" ? "Accepted. Priya gets the link." : "Declined. Priya is refunded."}<button type="button" onClick={() => setAnswer(null)} className="font-semibold underline underline-offset-2">Undo</button></p>
          : <div className="grid grid-cols-2 gap-2 text-[14px] font-semibold"><button type="button" onClick={() => setAnswer("no")} className="h-10 rounded-[10px] border border-line hover:bg-soft">Decline</button><button type="button" onClick={() => setAnswer("yes")} className="h-10 rounded-[10px] bg-ink text-white hover:bg-[#2c2b34]">Accept</button></div>}
      </div>
    </div>
  );
}
