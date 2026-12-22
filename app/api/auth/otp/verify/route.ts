import { route, str, limit } from "@/backend/http";
import { verifyOtp } from "@/backend/auth";
export const POST = route((b, req) => { limit(req, "otp-verify", 40); return verifyOtp(str(b, "phone", 40), str(b, "code", 6)); });
