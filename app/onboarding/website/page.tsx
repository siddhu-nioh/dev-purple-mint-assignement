import type { Metadata } from "next";
import { DM_Sans, Figtree, Urbanist } from "next/font/google";
import { redirect } from "next/navigation";
import { getSession, isDemoUser, toProfile } from "@/backend/session";
import { WebsitePreview } from "@/frontend/onboarding/WebsitePreview";

export const metadata: Metadata = { title: "Here's your website" };

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", preload: false });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist", preload: false });

export default async function WebsitePage() {
  const s = await getSession();
  if (!s) redirect("/login");
  return (
    <div className={`${figtree.variable} ${dmSans.variable} ${urbanist.variable}`}>
      <WebsitePreview profile={toProfile(s)} sample={isDemoUser(s.user)} ready={s.workspace.bookings_ready} />
    </div>
  );
}
