import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/backend/session";
import { store } from "@/backend/store";
import { HomeView } from "@/frontend/dashboard/HomeView";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const s = await getSession();
  if (!s) redirect("/login");
  const all = s.workspace.bookings_ready ? await store().listBookings(s.workspace.id) : [];
  return <HomeView name={s.user.first_name} calls={all.filter((b) => b.status === "upcoming")} requests={all.filter((b) => b.status === "requested").length} />;
}
