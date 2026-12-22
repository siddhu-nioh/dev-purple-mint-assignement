"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

export interface Option { value: string; label: string; hint?: string; disabled?: boolean }

/** Small dropdown (listbox) with mouse and keyboard support. */
export function Menu({ label, value, options, onChange, button, className, menuClass = "", footer, startOpen = false, size = 11 }: { label: string; value: string; options: Option[]; onChange: (v: string) => void; button?: ReactNode; className: string; menuClass?: string; footer?: string; startOpen?: boolean; size?: number }) {
  const [open, setOpen] = useState(startOpen);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const el = list.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? list.current?.querySelector<HTMLElement>("button:not(:disabled)");
    if (el && list.current) { list.current.scrollTop = el.offsetTop - 66; el.focus({ preventScroll: true }); }
    const out = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [open]);

  const close = () => { setOpen(false); trigger.current?.focus(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); close(); }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(list.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
    items[(items.indexOf(document.activeElement as HTMLElement) + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return (
    <div ref={box} className="relative">
      <button ref={trigger} type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={label} onClick={() => setOpen(!open)} className={`${className} ${open ? "is-open" : ""}`}>
        {button}{options.find((o) => o.value === value)?.label ?? value}<Icon name="down" size={size} />
      </button>
      {open && (
        <div onKeyDown={onKey} className={`animate-pop absolute z-30 rounded-xl border border-line bg-white p-[6px] shadow-pop ${menuClass}`}>
          <div ref={list} id={id} role="listbox" aria-label={label} className="relative max-h-[199px] overflow-y-auto [scrollbar-width:none]">
            {options.map((o) => (
              <button key={o.value} type="button" role="option" aria-selected={o.value === value} disabled={o.disabled} onClick={() => { onChange(o.value); close(); }} className={`mb-[2px] flex h-[31px] w-full items-center justify-between gap-4 whitespace-nowrap rounded-md px-[10px] text-left text-[13px] disabled:cursor-not-allowed disabled:text-[#b8b7be] ${o.value === value ? "bg-[#f3f2f0] font-semibold" : "hover:bg-soft"}`}>
                {o.label}{o.value === value ? <Icon name="check" size={12} /> : o.hint && <span className="text-[11px]">{o.hint}</span>}
              </button>
            ))}
          </div>
          {footer && <p className="border-t border-line pb-1 pt-[3px] text-[11.500px] leading-[14px] text-faint">{footer}</p>}
        </div>
      )}
    </div>
  );
}
