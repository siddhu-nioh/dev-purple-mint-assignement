import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/backend/session";
import { store } from "@/backend/store";
import { BookingsView } from "@/frontend/bookings/BookingsView";

export const metadata: Metadata = { title: "Bookings" };

export default async function BookingsPage() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (!s.workspace.bookings_ready) redirect("/bookings/intro");
  return <BookingsView initial={await store().listBookings(s.workspace.id)} />;
}
