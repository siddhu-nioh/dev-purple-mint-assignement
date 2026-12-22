import Link from "next/link";
import { notFound } from "next/navigation";

const SECTIONS: Record<string, string> = { messages: "Messages", analytics: "Analytics", brands: "Brands & Work", "dm-automation": "DM Automation", scheduling: "Scheduling Posts", wallet: "Wallet & Earnings", learn: "Learn & Earn" };

/** Menu items that have no screen in the design. */
export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const title = Object.hasOwn(SECTIONS, section) ? SECTIONS[section] : notFound();
  return (
    <main className="px-5 pb-16 pt-8 lg:pl-[34px] lg:pr-10">
      <h1 className="text-[24px] font-semibold leading-8">{title}</h1>
      <p className="mt-1 text-[14px] text-muted">This page isn’t part of the design for this assignment.</p>
      <Link href="/bookings" className="mt-6 inline-flex h-10 items-center rounded-[10px] bg-ink px-5 text-[14px] font-semibold text-white">Go to Bookings</Link>
    </main>
  );
}
