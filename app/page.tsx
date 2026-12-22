import type { Metadata } from "next";
import { nextStep } from "@/backend/auth";
import { getSession } from "@/backend/session";
import { Landing } from "@/frontend/landing/Landing";

export const metadata: Metadata = { title: { absolute: "Creators.app · Paid 1:1 calls, memberships and one link for creators" } };
export const dynamic = "force-dynamic";

export default async function Page() {
  // The page must still open if the session cannot be read; it then shows Sign In.
  const s = await getSession().catch(() => null);
  return <Landing dashboard={s ? nextStep(s.user) : null} />;
}
