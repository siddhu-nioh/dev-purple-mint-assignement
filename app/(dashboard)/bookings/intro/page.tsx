import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/backend/session";
import { Icon } from "@/frontend/components/Icon";

export const metadata: Metadata = { title: "Set up bookings" };

export default async function IntroPage() {
  const s = await getSession();
  if (!s) redirect("/login");
  // The demo account is already set up, so its intro is shown as a preview with nothing done yet.
  const done = s.workspace.bookings_ready && s.workspace.id === s.user.id ? 1 : 0;
  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-16 pt-8 lg:pl-10 lg:pr-10 lg:pt-10">
      <h1 className="text-[28px] font-semibold leading-9">Bookings</h1>
      <p className="mt-[3px] text-[14px] leading-5 text-muted">Get booked for 1:1 calls by fans and brands.</p>
      <section className="relative mt-[19px] flex min-h-[404px] flex-col overflow-hidden rounded-[22px] bg-ink px-6 py-10 text-white sm:px-14 sm:pt-[54px]">
        <p className="text-[12px] font-medium leading-4 tracking-[0.12em] text-[#a5a4ad]">BOOKINGS · 1:1 CALLS</p>
        <h2 className="mt-[18px] text-[30px] font-semibold leading-[1.15] tracking-[-0.005em] sm:text-[38px] sm:leading-[46px]">Get paid for your time,<br />and let brands come to you</h2>
        <p className="mt-[18px] max-w-[520px] text-[16px] leading-[25px] text-[#c8c7d0]">Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
        <Link href="/bookings/availability" className="mt-[18px] flex h-12 w-fit items-center gap-[13px] rounded-xl bg-white px-[22px] text-[15px] font-semibold text-ink hover:bg-soft">Set up bookings<Icon name="arrowUpRight" size={13} weight={1.800} /></Link>
        <p className="mt-[18px] text-[13px] leading-[18px] text-faint">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        <div className="pointer-events-none absolute right-[-22px] top-[-7px] hidden size-[418px] text-ink xl:block" aria-hidden="true">
          {[418, 300, 179].map((d) => <span key={d} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2e2d34]" style={{ width: d, height: d }} />)}
          <div className="absolute left-[16px] top-[136px] w-[261px] rotate-[3deg] rounded-[14px] bg-white p-4 shadow-pop">
            <div className="flex gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-soft text-[9px] font-semibold">P</span><span className="flex-1 whitespace-nowrap"><b className="block text-[13px] font-semibold leading-4">Priya Sharma</b><span className="block text-[11px] leading-4 text-muted">Video · 30 min · Thu 4:00 PM</span></span><b className="self-center text-[13px] font-semibold">₹1,500</b></div>
            <div className="mt-[9px] grid grid-cols-2 gap-2 text-center text-[13px] font-semibold"><span className="rounded-[9px] border border-line py-2 leading-[17px]">Decline</span><span className="rounded-[9px] bg-ink py-2 leading-[19px] text-white">Accept</span></div>
          </div>
          <span className="absolute left-[130px] top-[269px] flex h-[27px] items-center gap-[6px] rounded-full bg-white px-[10px] text-[11px] font-semibold shadow-pop"><Icon name="handshake" size={13} />Nike wants a collab call</span>
        </div>
      </section>
      <section className="mt-5 rounded-[18px] border border-line">
        <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-2 border-b border-line px-7 py-2"><h2 className="text-[12px] font-semibold tracking-[0.1em] text-muted">GET STARTED · 2 STEPS + 2 s OPTIONAL</h2><p className="flex items-center gap-[10px] text-[13px] text-body"><span className="flex gap-1">{[0, 1].map((n) => <span key={n} className={`h-1 w-7 rounded-full ${n < done ? "bg-ink" : "bg-line"}`} />)}</span>{done} of 2 done</p></div>
        <div className="grid md:grid-cols-2">
          <div className="border-b border-line px-7 pb-7 pt-6 md:border-b-0 md:border-r"><span className="flex size-[30px] items-center justify-center rounded-lg bg-soft text-[13px] font-semibold text-body">{done ? <Icon name="check" size={14} /> : 1}</span><h3 className="mt-[10px] text-[17px] font-semibold leading-[22px]">Set your hours &amp; prices</h3><p className="mt-[9px] text-[14px] leading-[21px] text-muted">Pick when people can book you and what each call costs — all on one page.</p><Link href="/bookings/availability" className="mt-6 flex h-[33px] w-fit items-center gap-[9px] rounded-[10px] bg-ink px-[15px] text-[13px] font-semibold text-white hover:bg-[#2c2b34]"><Icon name="calendar" size={12} weight={1.700} />Set hours &amp; prices</Link></div>
          <div className="px-7 pb-7 pt-6"><span className="flex size-[30px] items-center justify-center rounded-lg bg-soft text-[13px] font-semibold text-body">2</span><h3 className="mt-[10px] flex items-center gap-[9px] text-[17px] font-semibold leading-[22px]">Let AI take brand calls<span className="flex h-[22px] items-center rounded-full bg-soft px-[10px] text-[11.500px] font-medium text-body">Optional</span></h3><p className="mt-[9px] text-[14px] leading-[21px] text-muted">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p></div>
        </div>
      </section>
    </main>
  );
}
