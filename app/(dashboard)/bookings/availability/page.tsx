import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/backend/session";
import { store } from "@/backend/store";
import { AvailabilityView } from "@/frontend/availability/AvailabilityView";

export const metadata: Metadata = { title: "Availability & pricing" };

export default async function AvailabilityPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const s = await getSession();
  if (!s) redirect("/login");
  const { tab } = await searchParams;
  const calls = (await store().listBookings(s.workspace.id)).filter((b) => b.status === "upcoming");
  return <AvailabilityView initial={s.workspace.availability} calls={calls} firstTime={!s.workspace.bookings_ready} startTab={tab === "availability" || tab === "pricing" ? tab : null} username={s.user.username ?? ""} isDemo={s.workspace.id !== s.user.id} />;
}
