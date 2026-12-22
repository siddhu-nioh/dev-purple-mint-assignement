import { route, limit } from "@/backend/http";
import { demoLogin } from "@/backend/auth";
export const POST = route((_b, req) => { limit(req, "demo", 60); return demoLogin(); });
