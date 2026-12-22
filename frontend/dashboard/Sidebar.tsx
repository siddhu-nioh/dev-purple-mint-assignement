"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/frontend/api";
import { Icon, type IconName } from "@/frontend/components/Icon";
import type { Profile } from "@/shared/types";
import { MOMENTS } from "@/shared/moments";
import { OFFERS } from "@/frontend/sample/data";
import { clearSaved, useSaved } from "@/frontend/sample/useSaved";
import { useDemo } from "./Demo";

const GROUPS: { title: string; items: { href: string; label: string; icon: IconName }[] }[] = [
  { title: "OVERVIEW", items: [{ href: "/home", label: "Home", icon: "home" }, { href: "/bookings", label: "Bookings", icon: "calendar" }, { href: "/messages", label: "Messages", icon: "messages" }, { href: "/analytics", label: "Analytics", icon: "analytics" }] },
  { title: "MAIN", items: [{ href: "/brands", label: "Brands & Work", icon: "handshake" }, { href: "/dm-automation", label: "DM Automation", icon: "bolt" }, { href: "/scheduling", label: "Scheduling Posts", icon: "gallery" }] },
  { title: "MORE", items: [{ href: "/wallet", label: "Wallet & Earnings", icon: "wallet" }, { href: "/learn", label: "Learn & Earn", icon: "book" }] },
];
const initials = (a: string, b: string) => `${a[0] ?? ""}${b[0] ?? ""}`.toUpperCase() || "ME";

function Face({ text, src }: { text: string; src?: string | null }) {
  // eslint-disable-next-line @next/next/no-img-element -- stored as a small data URL
  if (src) return <img src={src} alt="" className="size-8 shrink-0 rounded-full object-cover" />;
  return <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#2c2b2f] text-[12px] text-white">{text}</span>;
}

export function Sidebar({ profile }: { profile: Profile }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuBox = useRef<HTMLDivElement>(null);
  const { moment, setMoment } = useDemo();
  const newOffers = useSaved("offers", OFFERS)[0].filter((o) => o.state === "new").length;
  const [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setOpen(false); setMenu(false); }

  useEffect(() => {
    if (!menu && !open) return;
    const out = (e: MouseEvent) => { if (!menuBox.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setOpen(false); } };
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, [menu, open]);

  const logout = async () => { await api("auth/logout", "POST").catch(() => {}); clearSaved(); window.location.href = "/login"; };
  // The design pairs Aanya's page with the "Karina Dang" account card, so the demo account shows the same.
  const account = profile.isDemo ? { a: "Karina", b: "Dang", mail: "karinadang.design@gmai" } : { a: profile.firstName, b: profile.lastName, mail: profile.email ?? "Signed in with mobile" };

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-soft px-4 lg:hidden">
        <span className="flex items-center gap-2 text-[16px] font-semibold text-body"><span className="size-6 rounded-md bg-ink" />Creators.app</span>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="flex size-10 items-center justify-center"><Icon name="menu" size={20} /></button>
      </div>
      {open && <div className="fixed inset-0 z-40 bg-ink/45 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[266px] flex-col overflow-y-auto border border-[#c0bebc] bg-soft px-5 pb-6 pt-6 text-body lg:visible lg:translate-x-0 lg:transition-none ${open ? "visible translate-x-0 transition-transform" : "invisible -translate-x-full"}`}>
        <Link href="/home" className="flex h-6 items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]"><span className="size-6 rounded-md bg-ink" />Creators.app</Link>
        <p className="mt-6 text-[12px] leading-4 text-muted">YOUR WEBSITE</p>
        <Link href="/onboarding/website" className="mt-[14px] flex h-14 shrink-0 items-center gap-[10px] rounded-[10px] border border-line bg-white px-[11px] text-[14px]">
          <Face text={initials(profile.firstName, profile.lastName)} src={profile.avatar} /><span className="min-w-0 flex-1 truncate">creators.app/{profile.username}</span><Icon name="right" size={14} className="mr-[2px]" />
        </Link>
        <nav aria-label="Main" className="mt-6">
          {GROUPS.map((g) => (
            <div key={g.title} className="mb-[23px]">
              <p className="mb-[7px] px-[10px] text-[12px] leading-4 text-muted">{g.title}</p>
              {g.items.map((i) => {
                const badge = i.href === "/brands" ? newOffers : 0;
                const active = path === i.href || path.startsWith(`${i.href}/`);
                return (
                  <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined} className={`flex h-11 items-center gap-[11px] rounded-lg border px-[10px] text-[16px] ${active ? "my-px border-line bg-white" : "border-transparent hover:bg-white/70"}`}>
                    <Icon name={i.icon} size={16} weight={1.3} /><span className="flex-1">{i.label}</span>
                    {badge > 0 && <span className="flex size-[18px] items-center justify-center rounded-full bg-red text-[12px] text-white" aria-label={`${badge} new`}>{badge}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div ref={menuBox} className="relative mt-auto pt-6">
          {menu && (
            <div className="animate-pop absolute inset-x-0 bottom-[calc(100%-18px)] rounded-xl border border-line bg-white p-2 text-[13px] shadow-pop">
              <p className="px-2 pb-1 pt-1 text-[11px] font-semibold text-muted">DEMO CLOCK · MON, OCT 5 2026</p>
              {MOMENTS.map((m) => (
                <button key={m.id} type="button" role="menuitemradio" aria-checked={moment === m.id} onClick={() => { setMoment(m.id); setMenu(false); }} className="flex w-full items-center justify-between rounded-lg px-2 py-[7px] text-left hover:bg-soft">{m.label}{moment === m.id && <Icon name="check" size={13} />}</button>
              ))}
              <div className="my-1 border-t border-line" />
              <Link href="/bookings/intro" className="block rounded-lg px-2 py-[7px] hover:bg-soft">See the Bookings intro</Link>
              <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-2 py-[7px] text-left text-danger hover:bg-soft"><Icon name="logout" size={13} />Log out</button>
            </div>
          )}
          <button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Account menu" className="flex h-[63px] w-full items-center gap-3 rounded-[10px] border border-line bg-white px-[10px] text-left">
            <Face text={initials(account.a, account.b)} src={profile.isDemo ? null : profile.avatar} />
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium leading-[18px]">{account.a} {account.b}</span><span className="mt-[5px] block overflow-hidden whitespace-nowrap text-[12px] leading-[15px] text-muted">{account.mail}</span></span>
            <Icon name="updown" size={22} weight={1.1} className="mr-[-2px]" />
          </button>
        </div>
      </aside>
    </>
  );
}
