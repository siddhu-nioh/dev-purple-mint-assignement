import { route, str, limit } from "@/backend/http";
import { sendOtp } from "@/backend/auth";
export const POST = route((b, req) => { limit(req, "otp-send", 20); return sendOtp(str(b, "phone", 40)); });
