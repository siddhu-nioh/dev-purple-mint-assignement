import { route } from "@/backend/http";
import { endSession } from "@/backend/session";
export const POST = route(async () => { await endSession(); return { next: "/login" }; });
