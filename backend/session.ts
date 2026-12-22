import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type { Profile } from "@/shared/types";
import { DEMO_EMAIL } from "@/shared/demo";
import { sign, verify } from "./crypto";
import { store, type UserRow, type WorkspaceRow } from "./store";

const COOKIE = "creators_session";
const WEEK = 60 * 60 * 24 * 7;

export const isDemoUser = (u: UserRow) => u.email === DEMO_EMAIL;

export async function startSession(user: UserRow) {
  const demo = isDemoUser(user);
  const ws = demo ? `demo-${randomUUID()}` : user.id;
  await store().createWorkspace(ws, user.id, demo);
  (await cookies()).set(COOKIE, sign({ uid: user.id, ws }, WEEK), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !!process.env.VERCEL, path: "/", maxAge: WEEK,
  });
}

export const endSession = async () => (await cookies()).delete(COOKIE);

export interface Session { user: UserRow; workspace: WorkspaceRow }

export async function getSession(): Promise<Session | null> {
  const s = verify<{ uid: string; ws: string }>((await cookies()).get(COOKIE)?.value);
  if (!s?.uid || !s.ws) return null;
  const user = await store().findUser("id", s.uid);
  if (!user) return null;
  const workspace = await store().getWorkspace(s.ws)
    // Demo data in memory disappears when the server restarts: give the visitor a fresh copy.
    ?? await store().createWorkspace(s.ws, user.id, isDemoUser(user));
  return { user, workspace };
}

export const toProfile = ({ user, workspace }: Session): Profile => ({
  id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name, username: user.username,
  avatar: user.avatar, theme: user.theme, bookingsReady: workspace.bookings_ready, isDemo: isDemoUser(user),
});
