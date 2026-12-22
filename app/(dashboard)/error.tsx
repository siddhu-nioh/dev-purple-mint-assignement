"use client";
import { Btn } from "@/frontend/components/ui";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-[20px] font-semibold">This page didn&apos;t load</h1>
      <p className="max-w-sm text-[14px] text-muted">Something went wrong on our side. Your bookings are safe. Please try again.</p>
      <Btn onClick={reset} className="h-10 rounded-[10px] px-5 text-[14px]">Try again</Btn>
    </main>
  );
}
