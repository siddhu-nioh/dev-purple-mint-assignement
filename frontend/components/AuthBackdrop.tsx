import Link from "next/link";

/** The grey wireframe from the design. It only appears blurred, behind every sign-in card. */
function Wireframe() {
  return (
    <div className="min-h-[1024px] bg-[#fafafa] font-inter">
      <header className="flex h-[65px] items-center justify-between bg-[#f5f5f5] px-6">
        <div className="h-6 w-[110px] bg-[#bfbfbf]" role="img" aria-label="Logo placeholder" />
        <nav className="absolute left-[416px] hidden gap-8 bg-white text-[14px] leading-[17px] text-[#666] lg:flex" aria-label="Placeholder">
          {[1, 2, 3, 4].map((n) => <span key={n}>Nav {n}</span>)}
        </nav>
        <div className="flex items-center gap-6 text-[14px]">
          <Link href="/login">Sign In</Link>
          <Link href="/login" className="rounded bg-[#1e1e1e] px-4 py-2 leading-[17px] text-white">Join as a Creator</Link>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1000px] flex-col items-center px-5 pt-[96px] text-center lg:px-0">
        <p className="text-[12px] leading-[15px] tracking-[0.1em] text-[#808080]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mt-5 max-w-[700px] text-[36px] font-bold leading-[1.21] text-[#333] sm:text-[48px] sm:leading-[58px]">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="mt-5 max-w-[560px] text-[18px] leading-[22px] text-[#737373]">Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.</p>
        <div className="mt-5 flex gap-3 text-[14px]">
          <Link href="/login" className="rounded bg-[#4d4d4d] px-6 py-3 leading-[17px] text-white">Get Started</Link>
          <Link href="/login" className="rounded border border-[#b3b3b3] bg-white px-6 py-3 leading-[17px] text-[#4d4d4d]">Learn More</Link>
        </div>
        <div className="mt-5 flex h-[460px] w-full items-center justify-center bg-[#d9d9d9] text-[14px] text-[#808080]">IMAGE PLACEHOLDER</div>
      </div>
    </div>
  );
}

export function AuthBackdrop({ soft = false }: { soft?: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#fafafa]" aria-hidden="true" inert>
      <div className="-mt-[27px]" style={{ filter: `blur(${soft ? 4 : 10}px)` }}><Wireframe /></div>
      <div className={`absolute inset-0 ${soft ? "bg-white/80" : "bg-white/50"}`} />
    </div>
  );
}
