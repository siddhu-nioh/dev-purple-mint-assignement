import { authed, str } from "@/backend/http";
import { actOnBooking } from "@/backend/bookings";
export const PATCH = authed(async ({ workspace }, b, req) => ({
  booking: await actOnBooking(workspace.id, decodeURIComponent(new URL(req.url).pathname.split("/").pop() ?? ""), str(b, "action"), str(b, "reason"), str(b, "note")),
}));
