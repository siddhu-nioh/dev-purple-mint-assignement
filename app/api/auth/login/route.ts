import { route, str, limit } from "@/backend/http";
import { login } from "@/backend/auth";
export const POST = route((b, req) => { limit(req, "login", 20); return login(str(b, "email"), str(b, "password")); });
