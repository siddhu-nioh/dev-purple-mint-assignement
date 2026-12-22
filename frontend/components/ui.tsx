"use client";
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "./Icon";

export const Spinner = ({ size = 16 }: { size?: number }) => (
  <span className="inline-block shrink-0 rounded-full border-2 border-current border-r-transparent" style={{ width: size, height: size, animation: "spin .7s linear infinite" }} role="status" aria-label="Loading" />
);

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { look?: "dark" | "line" | "red" | "redLine"; busy?: boolean; children: ReactNode };
const looks = {
  dark: "bg-ink text-white hover:bg-[#2c2b34]",
  line: "border border-line bg-white text-ink hover:bg-soft",
  red: "bg-[#dc4446] text-white hover:bg-[#c93a3c]",
  redLine: "border border-[#dc4446] bg-white text-[#dc4446] hover:bg-[#fff5f5]",
};
export function Btn({ look = "dark", busy, className = "", children, disabled, ...rest }: BtnProps) {
  return (
    <button type="button" {...rest} disabled={disabled || busy} className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed ${looks[look]} ${busy ? "opacity-80" : ""} ${className}`}>
      {busy && <Spinner size={14} />}{children}
    </button>
  );
}

/** Full-width button on the sign-in cards. */
export function FormButton({ busy, className = "", tone = "bg-ink hover:bg-[#2c2b34]", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; tone?: string }) {
  return (
    <button {...rest} disabled={rest.disabled || busy} className={`flex h-12 w-full items-center justify-center gap-2 rounded-lg text-[16px] transition-colors ${rest.disabled && !busy ? "cursor-not-allowed bg-[#e6e6e8] text-[#a6a6ad]" : `${tone} text-white`} ${className}`}>
      {busy && <Spinner />}{children}
    </button>
  );
}

const FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]';

/** Accessible overlay: traps focus, closes on Escape or outside click and gives focus back. */
export function Overlay({ label, onClose, children, className = "", dim = "bg-[#18171d]/45", side = false }: { label: string; onClose: () => void; children: ReactNode; className?: string; dim?: string; side?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const el = box.current!;
    if (!el.contains(document.activeElement)) el.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close.current(); }
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!items.length) return e.preventDefault();
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; before?.focus?.(); };
  }, []);
  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto ${dim}`} onMouseDown={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.backdrop) onClose(); }}>
      <div data-backdrop="1" className={side ? "flex min-h-full justify-end" : "flex min-h-full items-center justify-center p-4"}>
        <div ref={box} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`outline-none ${side ? "animate-slide" : "animate-pop"} ${className}`}>{children}</div>
      </div>
    </div>
  );
}

export const CloseButton = ({ onClick, className = "" }: { onClick: () => void; className?: string }) => (
  <button type="button" onClick={onClick} aria-label="Close" className={`flex size-8 items-center justify-center rounded-lg text-muted hover:bg-soft ${className}`}><Icon name="close" size={16} /></button>
);

/** Visible note for things that are demo-only, kept outside the designed card. */
export const DemoNote = ({ children }: { children: ReactNode }) => (
  <div className="fixed inset-x-0 bottom-4 z-10 mx-auto w-fit max-w-[calc(100vw-32px)] rounded-full bg-ink px-4 py-2 text-center text-[13px] leading-5 text-white shadow-pop" role="note">{children}</div>
);
