import { route, str, limit } from "@/backend/http";
import { checkReset, confirmReset, requestReset } from "@/backend/auth";

export const POST = route((b, req) => {
  limit(req, "reset", 20);
  const token = str(b, "token", 1000);
  if (token) return b.password ? confirmReset(token, str(b, "password")) : checkReset(token);
  // On Vercel use the real production address, never one a visitor could fake in a header.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return requestReset(str(b, "email"), host ? `https://${host}` : new URL(req.url).origin);
});
