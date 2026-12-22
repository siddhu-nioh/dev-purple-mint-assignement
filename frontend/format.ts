import type { Booking } from "@/shared/types";

/** All dates are shown in the creator's time zone from the design. */
const TZ = "Asia/Kolkata";
const parts = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d);

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const firstName = (n: string) => n.split(" ")[0];
export const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
export const start = (b: Booking) => new Date(b.startsAt);
export const end = (b: Booking) => new Date(start(b).getTime() + b.durationMin * 60_000);
export const time = (d: Date) => parts(d, { hour: "numeric", minute: "2-digit" });
export const kindName = (b: Booking) => (b.kind === "video" ? "Video" : "Voice");
export const callLabel = (b: Booking) => `${kindName(b)} · ${b.durationMin} min`;
export const dateLabel = (d: Date) => parts(d, { weekday: "short", month: "short", day: "numeric" });
export const weekday = (d: Date) => parts(d, { weekday: "short" }).toUpperCase();
export const dayNumber = (d: Date) => parts(d, { day: "numeric" });

const span = (a: string, b: string) => (a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)} – ${b}` : `${a} – ${b}`);
export const timeRange = (b: Booking) => span(time(start(b)), time(end(b)));

export const clockText = (min: number) => { const h = Math.floor(min / 60) % 24; return `${h % 12 || 12}:${String(min % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
export const rangeText = (r: { start: number; end: number }) => span(clockText(r.start), clockText(r.end));

export function duration(ms: number): string {
  const min = Math.max(0, Math.round(ms / 60_000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h >= 48) return `${Math.floor(h / 24)} days`;
  return min % 60 && h < 24 ? `${h}h ${min % 60}m` : `${h}h`;
}
/** Date-only strings (YYYY-MM-DD) as a UTC day, for the calendar. */
export const dateOnly = (s: string) => new Date(`${s}T00:00:00Z`);
export const dateOnlyLabel = (s: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(dateOnly(s));
