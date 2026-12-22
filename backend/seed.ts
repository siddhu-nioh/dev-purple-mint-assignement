import type { Availability, Booking } from "@/shared/types";

const h = (hour: number, min = 0) => hour * 60 + min;
const day = (...ranges: [number, number][]) => ({ enabled: ranges.length > 0, ranges: ranges.map(([start, end]) => ({ start, end })) });

export const seedAvailability = (): Availability => ({
  timezone: "Asia/Kolkata",
  week: [
    day([h(10), h(13)], [h(15), h(18)]),
    day([h(10), h(13)], [h(14), h(18)]),
    day([h(10), h(18)]),
    day([h(11), h(13)], [h(14), h(18)]),
    day([h(10), h(16)]),
    day([h(11), h(14)]),
    day(),
  ],
  unavailable: [{ id: "travelling", from: "2026-10-15", to: "2026-10-18", note: "Travelling" }],
  rules: { breakMin: 15, noticeHours: 24, windowDays: 30 },
  pricing: { video30: 1500, voice15: 800 },
});

const base = { declineReason: null, declineNote: null, otherRequests: 0, respondBy: null } as const;

export const seedBookings = (): Booking[] => [
  { ...base, id: "priya", name: "Priya Sharma", handle: "@priya.wellness", kind: "video", durationMin: 30, price: 1500, startsAt: "2026-10-08T16:00:00+05:30", status: "requested", history: "First-time booking", fanSince: "Aug 2026", respondBy: "2026-10-06T11:45:00+05:30", otherRequests: 1, message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit." },
  { ...base, id: "rohan", name: "Rohan Mehta", handle: "@rohan.lifts", kind: "voice", durationMin: 15, price: 800, startsAt: "2026-10-09T11:00:00+05:30", status: "requested", history: "Booked 2 calls before", fanSince: "Mar 2026", respondBy: "2026-10-07T05:45:00+05:30", message: "Quick fitness Q&A, following up on your last reel." },
  { ...base, id: "kabir", name: "Kabir Singh", handle: "@kabir.singh", kind: "video", durationMin: 30, price: 1500, startsAt: "2026-10-05T16:00:00+05:30", status: "upcoming", history: "Booked 1 call before", fanSince: "Jun 2026", message: "Looking forward to talking about content planning." },
  { ...base, id: "ananya", name: "Ananya Rao", handle: "@ananya.rao", kind: "voice", durationMin: 15, price: 800, startsAt: "2026-10-07T18:00:00+05:30", status: "upcoming", history: "First-time booking", fanSince: "Sep 2026", message: "I have a few questions about starting yoga." },
  { ...base, id: "meera", name: "Meera Iyer", handle: "@meera.iyer", kind: "video", durationMin: 30, price: 1500, startsAt: "2026-10-10T12:00:00+05:30", status: "upcoming", history: "Booked 3 calls before", fanSince: "Jan 2026", message: "Monthly check-in, same as last time." },
  { ...base, id: "ananya-2", name: "Ananya Rao", handle: "@ananya.rao", kind: "voice", durationMin: 15, price: 800, startsAt: "2026-10-21T18:00:00+05:30", status: "upcoming", history: "Booked 1 call before", fanSince: "Sep 2026", message: "Follow-up on our first call." },
  { ...base, id: "mamaearth", name: "Mamaearth", handle: "@mamaearth.in", kind: "video", durationMin: 30, price: 0, startsAt: "2026-10-22T14:00:00+05:30", status: "upcoming", history: "Brand call", fanSince: "Oct 2026", message: "Intro call about a skincare collaboration." },
  { ...base, id: "dev-past", name: "Dev Patel", handle: "@dev.runs", kind: "video", durationMin: 30, price: 1500, startsAt: "2026-10-02T17:00:00+05:30", status: "completed", history: "First-time booking", fanSince: "Jul 2026", message: "Race-day nutrition questions." },
  { ...base, id: "sara-past", name: "Sara Khan", handle: "@sarak", kind: "voice", durationMin: 15, price: 800, startsAt: "2026-09-29T12:00:00+05:30", status: "completed", history: "Booked 1 call before", fanSince: "May 2026", message: "Quick question about your morning routine." },
];
