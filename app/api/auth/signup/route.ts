import { route, str, limit } from "@/backend/http";
import { signup } from "@/backend/auth";
export const POST = route((b, req) => { limit(req, "signup", 20); return signup(str(b, "email"), str(b, "password")); });
