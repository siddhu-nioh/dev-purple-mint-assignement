"use client";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Icon } from "@/frontend/components/Icon";
import { DEMO_NOW } from "@/shared/demo";
import { MOMENTS, type Moment } from "@/shared/moments";


interface Toast { id: number; text: string; undo?: () => void; bad?: boolean }
interface Demo { moment: Moment; setMoment: (m: Moment) => void; now: Date; toast: (text: string, o?: { undo?: () => void; bad?: boolean }) => void }
const Ctx = createContext<Demo | null>(null);
export const useDemo = () => { const c = useContext(Ctx); if (!c) throw new Error("DemoProvider is missing"); return c; };

let timer: ReturnType<typeof setTimeout> | undefined;

export function DemoProvider({ initial, children }: { initial: Moment; children: ReactNode }) {
  const [moment, set] = useState<Moment>(initial);
  const [note, setNote] = useState<Toast | null>(null);
  const setMoment = useCallback((m: Moment) => { document.cookie = `demo_moment=${m}; path=/; max-age=86400; samesite=lax`; set(m); }, []);
  const toast = useCallback<Demo["toast"]>((text, o) => {
    clearTimeout(timer);
    setNote({ id: Date.now(), text, ...o });
    timer = setTimeout(() => setNote(null), 6000);
  }, []);
  const now = new Date(new Date(DEMO_NOW).getTime() + MOMENTS.find((m) => m.id === moment)!.add * 60_000);
  return (
    <Ctx.Provider value={{ moment, setMoment, now, toast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-[60] flex justify-center px-4">
        {note && (
          <div key={note.id} className={`animate-pop pointer-events-auto flex min-h-[41px] items-center gap-3 rounded-[10px] px-4 py-2 text-[13px] font-medium text-white shadow-[0_8px_24px_rgb(24_23_29/0.2)] ${note.bad ? "bg-red" : "bg-[#2e9260]"}`}>
            <Icon name={note.bad ? "warning" : "check"} size={15} />{note.text}
            {note.undo && <button type="button" onClick={() => { note.undo?.(); setNote(null); }} className="font-semibold underline underline-offset-2">Undo</button>}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
