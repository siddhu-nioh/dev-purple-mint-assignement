import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, toProfile } from "@/backend/session";
import { ProfileForm } from "@/frontend/onboarding/ProfileForm";

export const metadata: Metadata = { title: "Complete your profile" };

export default async function ProfilePage() {
  const s = await getSession();
  if (!s) redirect("/login");
  return <ProfileForm profile={toProfile(s)} />;
}
