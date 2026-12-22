export type CallKind = "video" | "voice";
export type BookingStatus = "requested" | "upcoming" | "declined" | "cancelled" | "completed";

export interface Booking {
  id: string;
  name: string;
  handle: string;
  kind: CallKind;
  durationMin: number;
  price: number;
  /** ISO time with offset, e.g. 2026-10-08T16:00:00+05:30 */
  startsAt: string;
  status: BookingStatus;
  /** Short line next to the handle, e.g. "First-time booking" */
  history: string;
  fanSince: string;
  message: string;
  /** ISO time after which an unanswered request expires */
  respondBy: string | null;
  /** How many other people asked for the same slot */
  otherRequests: number;
  declineReason: string | null;
  declineNote: string | null;
}

export interface TimeRange {
  /** Minutes from midnight */
  start: number;
  end: number;
}

export interface DayHours {
  enabled: boolean;
  ranges: TimeRange[];
}

export interface UnavailableDays {
  id: string;
  /** YYYY-MM-DD, both ends included */
  from: string;
  to: string;
  note: string;
}

export interface Availability {
  timezone: string;
  /** Monday first */
  week: DayHours[];
  unavailable: UnavailableDays[];
  rules: { breakMin: number; noticeHours: number; windowDays: number };
  pricing: { video30: number; voice15: number };
}

export interface Profile {
  id: string;
  email: string | null;
  firstName: string;
  lastName: string;
  username: string | null;
  avatar: string | null;
  theme: { color: string; font: string };
  /** False until the creator saves their hours for the first time */
  bookingsReady: boolean;
  isDemo: boolean;
}
