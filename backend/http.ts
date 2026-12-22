import "server-only";
import { NextResponse } from "next/server";
import { getSession, type Session } from "./session";

export class ApiError extends Error {
  constructor(public status: number, message: string, public field?: string) { super(message); }
}

type Body = Record<string, unknown>;
export const str = (b: Body, key: string, max = 300): string => {
  const v = b[key];
  if (v === undefined || v === null) return "";
  if (typeof v !== "string" || v.length > max) throw new ApiError(400, `Invalid ${key}.`, key);
  return v;
};

/** Wraps a route: reads JSON, turns ApiError into a clean response and hides unexpected errors. */
export function route(fn: (body: Body, req: Request) => Promise<object>) {
  return async (req: Request) => {
    try {
      let body: unknown = {};
      if (req.method !== "GET") {
        // Requiring JSON also stops plain cross-site form posts.
        if (!req.headers.get("content-type")?.includes("application/json")) throw new ApiError(415, "Send JSON.");
        body = await req.json().catch(() => null);
        if (!body || typeof body !== "object" || Array.isArray(body)) throw new ApiError(400, "Invalid request.");
      }
      return NextResponse.json(await fn(body as Body, req));
    } catch (e) {
      if (e instanceof ApiError) return NextResponse.json({ error: e.message, field: e.field }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export const authed = (fn: (s: Session, body: Body, req: Request) => Promise<object>) =>
  route(async (body, req) => {
    const s = await getSession();
    if (!s) throw new ApiError(401, "Please sign in again.");
    return fn(s, body, req);
  });

/** Small per-server limiter: slows down password and code guessing. */
const hits = new Map<string, { n: number; reset: number }>();
export function limit(req: Request, key: string, max: number, windowMs = 10 * 60_000) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const id = `${key}:${req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"}`;
  const h = hits.get(id);
  if (!h || h.reset < now) hits.set(id, { n: 1, reset: now + windowMs });
  else if (++h.n > max) throw new ApiError(429, "Too many attempts. Please wait a few minutes and try again.");
}
