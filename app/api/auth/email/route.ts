import { route, str, limit } from "@/backend/http";
import { emailExists } from "@/backend/auth";
export const POST = route((b, req) => { limit(req, "email", 60); return emailExists(str(b, "email")); });
