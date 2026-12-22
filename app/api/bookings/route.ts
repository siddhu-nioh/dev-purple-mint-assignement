import { authed } from "@/backend/http";
import { store } from "@/backend/store";
export const GET = authed(async ({ workspace }) => ({ bookings: await store().listBookings(workspace.id) }));
