/** The design shows four moments around Kabir's 4:00 PM call. Switch between them in the account menu. */
export const MOMENTS = [
  { id: "before", label: "1:45 PM · call in 2h 15m", add: 0 },
  { id: "soon", label: "3:50 PM · call in 10 min", add: 125 },
  { id: "join", label: "3:52 PM · call in 8 min", add: 127 },
  { id: "live", label: "4:02 PM · call has started", add: 137 },
] as const;
export type Moment = (typeof MOMENTS)[number]["id"];
export const isMoment = (v: unknown): v is Moment => MOMENTS.some((m) => m.id === v);
