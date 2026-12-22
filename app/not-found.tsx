import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-[22px] font-semibold">We couldn’t find that page</h1>
      <p className="text-[14px] text-muted">The link may be old or typed wrong.</p>
      <Link href="/" className="mt-2 flex h-10 items-center rounded-[10px] bg-ink px-5 text-[14px] font-semibold text-white">Go to the start</Link>
    </main>
  );
}
