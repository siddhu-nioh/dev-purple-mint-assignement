import { authed } from "@/backend/http";
import { parseAvailability } from "@/backend/bookings";
import { store } from "@/backend/store";
export const GET = authed(async ({ workspace }) => ({ availability: workspace.availability }));
export const PUT = authed(async ({ workspace }, b) => {
  const availability = parseAvailability(b.availability);
  await store().saveAvailability(workspace.id, availability);
  return { availability };
});
