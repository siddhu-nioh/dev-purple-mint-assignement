import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { nextStep } from "@/backend/auth";
import { getSession } from "@/backend/session";
import { LoginFlow } from "@/frontend/auth/LoginFlow";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  if (!reset) {
    const s = await getSession();
    if (s) redirect(nextStep(s.user));
  }
  return <LoginFlow resetToken={typeof reset === "string" ? reset : null} />;
}
