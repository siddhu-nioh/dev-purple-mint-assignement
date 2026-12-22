import Link from "next/link";
import { Icon, type IconName } from "@/frontend/components/Icon";
import { DemoButton, HeroRequest, LandingNav, Logo } from "./LandingNav";

const HOURS = [["Mon", "10:00 AM – 1:00 PM", "3:00 – 6:00 PM"], ["Tue", "10:00 AM – 1:00 PM", "2:00 – 6:00 PM"], ["Wed", "10:00 AM – 6:00 PM"], ["Thu", "11:00 AM – 1:00 PM", "2:00 – 6:00 PM"], ["Fri", "10:00 AM – 4:00 PM"]];
const MORE: [IconName, string, string][] = [
  ["messages", "Messages", "Fan and brand chats in one inbox."],
  ["bolt", "DM automation", "Reply to a keyword with the right link."],
  ["handshake", "Brand work", "Read offers and track what you owe."],
  ["wallet", "Wallet", "See every rupee in and every payout."],
];
const STEPS = [["Make your page", "Add your name, photo and username, then pick a colour and font."], ["Set hours and prices", "Choose the days you’re free and what a video or voice call costs."], ["Share one link", "Fans book and pay. You accept or decline, and join from your dashboard."]];
const PLANS = [
  { name: "Starter", price: "₹0", note: "For trying it out", items: ["Your own page", "Up to 5 calls a month", "10% fee on earnings"] },
  { name: "Creator", price: "₹499", note: "For regular bookings", items: ["Unlimited calls", "Memberships and paid posts", "DM automation", "5% fee on earnings"], best: true },
  { name: "Studio", price: "₹1,499", note: "For teams and managers", items: ["Everything in Creator", "Up to 5 team members", "Brand deal tracking", "2% fee on earnings"] },
];
const FAQ = [
  ["What happens if I decline a call?", "The fan gets a full refund and sees your note, if you leave one. You can undo a decline from the message that appears."],
  ["Can I block days when I travel?", "Yes. Add unavailable days with a short note. If a call is already booked on those days, you’re warned before you save."],
  ["Do I need my own website?", "No. Your page lives at creators.app/yourname and can replace every other link in your bio."],
  ["Can I change my prices later?", "Any time. New prices apply to new bookings only, so calls already booked keep the old price."],
  ["Is this a real service?", "This is a demo project. The booking flows work, and the names, prices and payments are samples."],
];
const h2 = "text-[30px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[40px]";
const wrap = "mx-auto max-w-[1160px] px-5";

export function Landing({ dashboard }: { dashboard: string | null }) {
  return (
    <div className="bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <LandingNav dashboard={dashboard} />
      <main id="main">
        <section className={`${wrap} pt-14 text-center sm:pt-20`}>
          <p className="text-[13px] font-medium text-brand">For coaches, teachers and creators</p>
          <h1 className="mx-auto mt-4 max-w-[760px] text-balance text-[42px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[64px]">Get paid for the calls your fans ask for</h1>
          <p className="mx-auto mt-5 max-w-[560px] text-pretty text-[18px] leading-7 text-muted">Set your hours, name your price and share one link. Fans book a video or voice call, and you decide who gets a yes.</p>
          <div className="mt-7 flex flex-col justify-center gap-3 text-[16px] font-medium sm:flex-row">
            <Link href={dashboard ?? "/login"} className="flex h-12 items-center justify-center rounded-xl bg-brand px-7 text-white transition-colors hover:bg-[#4a20e6]">{dashboard ? "Open dashboard" : "Get Started"}</Link>
            <DemoButton className="h-12 w-full rounded-xl border border-line px-7 hover:bg-soft" />
          </div>
          <div className="relative mt-12 pb-20 sm:pb-0">
            <img src="/photos/sunset.webp" alt="A yoga teacher stretching by the sea at sunset" width={1200} height={757} fetchPriority="high" className="h-[380px] w-full rounded-[24px] object-cover object-[60%_60%] sm:h-[520px]" />
            <div className="absolute inset-x-4 bottom-0 sm:inset-x-auto sm:bottom-8 sm:left-8"><HeroRequest /></div>
          </div>
        </section>

        <section id="features" className={`${wrap} scroll-mt-20 pt-24 sm:pt-32`}>
          <h2 className={`${h2} max-w-[620px]`}>Everything between “can we talk?” and getting paid</h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
            <article className="rounded-[20px] bg-beige p-6 sm:p-8">
              <h3 className="text-[22px] font-semibold tracking-[-0.015em]">Your hours, not theirs</h3>
              <p className="mt-2 max-w-[440px] text-[16px] leading-6 text-muted">Fans only see times you’ve opened. Add breaks, notice periods and days off.</p>
              <ul className="mt-6 divide-y divide-line rounded-2xl bg-white px-4 text-[14px]">{HOURS.map(([d, ...slots]) => <li key={d} className="flex min-h-[54px] items-center gap-2 py-2"><span className="w-12 shrink-0 font-medium">{d}</span><span className="flex flex-wrap gap-2">{slots.map((s) => <span key={s} className="whitespace-nowrap rounded-lg bg-soft px-3 py-[6px]">{s}</span>)}</span></li>)}</ul>
            </article>
            <article className="flex flex-col overflow-hidden rounded-[20px] bg-beige">
              <div className="p-6 sm:p-8"><h3 className="text-[22px] font-semibold tracking-[-0.015em]">One page for all of it</h3><p className="mt-2 text-[16px] leading-6 text-muted">Posts, memberships and bookings under your own name.</p></div>
              <div className="relative min-h-[300px] flex-1"><img src="/photos/studio.webp" alt="A teacher sitting on a yoga mat in a bright studio" loading="lazy" className="absolute inset-0 size-full object-cover" /><p className="absolute bottom-5 left-5 rounded-full bg-white px-4 py-2 text-[14px] font-medium shadow-card">creators.app/aanya</p></div>
            </article>
          </div>
          <div className="mt-5 grid overflow-hidden rounded-[20px] bg-beige md:grid-cols-[1fr_1.4fr]">
            <div className="p-6 sm:p-8"><h3 className="text-[22px] font-semibold tracking-[-0.015em]">Posts that go out on time</h3><p className="mt-2 text-[16px] leading-6 text-muted">Plan the week in one sitting. Choose the photo, write the caption, pick a time.</p></div>
            <div className="grid grid-cols-3 gap-1">{[["bowl", "A bowl of vegetables and chickpeas"], ["beach", "A yoga class on the beach"], ["run", "Running shoes on stone steps"]].map(([p, alt]) => <img key={p} src={`/photos/${p}.webp`} alt={alt} loading="lazy" className="h-[180px] w-full object-cover sm:h-[240px]" />)}</div>
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">{MORE.map(([i, t, d]) => <li key={t}><Icon name={i} size={22} className="text-brand" /><h3 className="mt-3 text-[16px] font-semibold">{t}</h3><p className="mt-1 text-[15px] leading-[22px] text-muted">{d}</p></li>)}</ul>
        </section>

        <section id="how" className={`${wrap} scroll-mt-20 pt-24 sm:pt-32`}>
          <h2 className={h2}>Open for bookings in three steps</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">{STEPS.map(([t, d], i) => <li key={t} className="border-t-2 border-ink pt-5"><span className="text-[15px] font-semibold text-brand">{i + 1}</span><h3 className="mt-2 text-[20px] font-semibold tracking-[-0.01em]">{t}</h3><p className="mt-2 text-[16px] leading-6 text-muted">{d}</p></li>)}</ol>
        </section>

        <section id="pricing" className={`${wrap} scroll-mt-20 pt-24 sm:pt-32`}>
          <h2 className={h2}>Start free, upgrade when you’re busy</h2>
          <p className="mt-3 text-[16px] text-muted">Sample prices, per month.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">{PLANS.map((p) => (
            <article key={p.name} className={`flex flex-col rounded-[20px] p-6 sm:p-7 ${p.best ? "bg-ink text-white" : "border border-line"}`}>
              <h3 className="text-[18px] font-semibold">{p.name}</h3><p className={`mt-1 text-[14px] ${p.best ? "text-white/75" : "text-muted"}`}>{p.note}</p>
              <p className="mt-5 text-[40px] font-semibold leading-none tracking-[-0.03em]">{p.price}</p>
              <ul className="mb-7 mt-6 space-y-3 text-[15px]">{p.items.map((i) => <li key={i} className="flex gap-3"><Icon name="check" size={16} weight={2} className="mt-[3px]" />{i}</li>)}</ul>
              <Link href="/login" aria-label={`Choose ${p.name}`} className={`mt-auto flex h-12 items-center justify-center rounded-xl text-[15px] font-semibold ${p.best ? "bg-white text-ink hover:bg-soft" : "border border-line hover:bg-soft"}`}>Choose {p.name}</Link>
            </article>
          ))}</div>
        </section>

        <section id="faq" className={`${wrap} grid scroll-mt-20 gap-8 pt-24 sm:pt-32 lg:grid-cols-[1fr_1.6fr]`}>
          <h2 className={h2}>Questions, answered</h2>
          <div className="border-t border-line">{FAQ.map(([q, a]) => <details key={q} className="group border-b border-line"><summary className="flex list-none items-center justify-between gap-4 py-5 text-[17px] font-medium [&::-webkit-details-marker]:hidden">{q}<Icon name="plus" size={18} className="transition-transform group-open:rotate-45" /></summary><p className="max-w-[600px] pb-5 text-[16px] leading-6 text-muted">{a}</p></details>)}</div>
        </section>

        <section className={`${wrap} pt-24 sm:pt-32`}>
          <div className="relative overflow-hidden rounded-[24px] bg-ink">
            <img src="/photos/beach.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover" /><div className="absolute inset-0 bg-ink/70 sm:bg-transparent sm:bg-linear-to-r sm:from-ink sm:from-35% sm:to-ink/10" />
            <div className="relative px-6 py-16 text-white sm:px-14 sm:py-24"><h2 className={`${h2} max-w-[440px]`}>Your next booking is one link away</h2><div className="mt-7 flex flex-col gap-3 text-[16px] font-medium sm:flex-row"><Link href={dashboard ?? "/login"} className="flex h-12 items-center justify-center rounded-xl bg-white px-7 text-ink hover:bg-soft">{dashboard ? "Open dashboard" : "Join as a Creator"}</Link><DemoButton className="h-12 w-full rounded-xl border border-white/60 px-7 hover:bg-white/10" /></div></div>
          </div>
        </section>
      </main>
      <footer className={`${wrap} mt-20 border-t border-line py-10 text-[14px] text-muted`}>
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><span className="text-ink"><Logo /></span><nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">{[["#features", "Features"], ["#how", "How it works"], ["#pricing", "Pricing"], ["#faq", "FAQ"], dashboard ? [dashboard, "Dashboard"] : ["/login", "Sign In"]].map(([href, t]) => <a key={t} href={href} className="hover:text-ink">{t}</a>)}</nav></div>
        <p className="mt-6">A demo project with sample names and prices. Photos from Unsplash.</p>
      </footer>
    </div>
  );
}
