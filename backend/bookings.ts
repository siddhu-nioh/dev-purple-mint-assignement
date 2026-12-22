import "server-only";
import type { Availability, Booking } from "@/shared/types";
import { ApiError } from "./http";
import { store } from "./store";

export async function actOnBooking(ws: string, id: string, action: string, reason: string, note: string): Promise<Booking> {
  const moves: Record<string, [Booking["status"], Partial<Booking>]> = {
    accept: ["requested", { status: "upcoming" }],
    decline: ["requested", { status: "declined", declineReason: reason || null, declineNote: note || null }],
    "undo-decline": ["declined", { status: "requested", declineReason: null, declineNote: null }],
    cancel: ["upcoming", { status: "cancelled", declineReason: reason || null, declineNote: note || null }],
    "undo-cancel": ["cancelled", { status: "upcoming", declineReason: null, declineNote: null }],
  };
  const move = Object.hasOwn(moves, action) ? moves[action] : null;
  if (!move) throw new ApiError(400, "Unknown action.");
  const done = await store().moveBooking(ws, id, ...move);
  if (!done) throw new ApiError(409, "This booking has already changed. Please refresh the page.");
  return done;
}

const int = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Checks every field from the browser and returns a clean copy. */
export function parseAvailability(input: unknown): Availability {
  const bad = (m = "Invalid availability.") => { throw new ApiError(400, m); };
  const a = input as Availability;
  if (!a || typeof a !== "object" || !Array.isArray(a.week) || a.week.length !== 7 || !Array.isArray(a.unavailable) || a.unavailable.length > 100 || !a.rules || !a.pricing) return bad();
  try { new Intl.DateTimeFormat("en", { timeZone: a.timezone }); } catch { bad("Unknown time zone."); }
  const week = a.week.map((d) => {
    if (!d || !Array.isArray(d.ranges) || d.ranges.length > 10) return bad();
    const ranges = d.ranges.map((r) => (r && int(r.start, 0, 1440) && int(r.end, 0, 1440) && r.start < r.end ? { start: r.start, end: r.end } : bad("Each time slot must end after it starts."))).sort((x, y) => x.start - y.start);
    if (ranges.some((r, i) => i > 0 && r.start < ranges[i - 1].end)) bad("Time slots on the same day can't overlap.");
    return { enabled: !!d.enabled && ranges.length > 0, ranges };
  });
  const unavailable = a.unavailable.map((u) =>
    u && isDate(u.from) && isDate(u.to) && u.from <= u.to && typeof u.id === "string" && u.id.length <= 60
      ? { id: u.id, from: u.from, to: u.to, note: String(u.note ?? "").slice(0, 80) } : bad("Invalid unavailable days."));
  const { breakMin, noticeHours, windowDays } = a.rules, { video30, voice15 } = a.pricing;
  if (!int(breakMin, 0, 120) || !int(noticeHours, 0, 336) || !int(windowDays, 1, 365)) bad("Invalid booking rules.");
  if (!int(video30, 0, 1000000) || !int(voice15, 0, 1000000)) bad("Prices must be whole numbers.");
  return { timezone: a.timezone, week, unavailable, rules: { breakMin, noticeHours, windowDays }, pricing: { video30, voice15 } };
}
