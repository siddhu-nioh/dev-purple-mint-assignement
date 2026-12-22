import "server-only";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import type { Availability, Booking } from "@/shared/types";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/shared/demo";
import { hashPassword } from "./crypto";
import { seedAvailability, seedBookings } from "./seed";

export interface UserRow {
  id: string; email: string | null; password_hash: string | null;
  first_name: string; last_name: string; username: string | null; avatar: string | null;
  theme: { color: string; font: string };
}
export interface WorkspaceRow { id: string; user_id: string; bookings_ready: boolean; availability: Availability }
export interface OtpRow { phone: string; code_hash: string; attempts: number; expires_at: Date }
export type UserPatch = Partial<Omit<UserRow, "id">>;

/** Raised when an email or username is already used by someone else. */
export class TakenError extends Error {}

export interface Store {
  findUser(by: "id" | "email" | "username", value: string): Promise<UserRow | null>;
  createUser(u: UserPatch): Promise<UserRow>;
  updateUser(id: string, patch: UserPatch): Promise<UserRow | null>;
  getWorkspace(id: string): Promise<WorkspaceRow | null>;
  createWorkspace(id: string, userId: string, ready: boolean): Promise<WorkspaceRow>;
  saveAvailability(id: string, a: Availability): Promise<void>;
  listBookings(ws: string): Promise<Booking[]>;
  /** Changes the booking only if it is still in `from`. Returns null when it is not. */
  moveBooking(ws: string, id: string, from: Booking["status"], patch: Partial<Booking>): Promise<Booking | null>;
  putOtp(o: OtpRow): Promise<void>;
  /** Counts one attempt and returns the row, or null when there is no code. */
  tryOtp(phone: string): Promise<OtpRow | null>;
  deleteOtp(phone: string): Promise<void>;
}

const DEMO_USER_ID = "demo-aanya";
const demoUser = async (): Promise<UserRow> => ({
  id: DEMO_USER_ID, email: DEMO_EMAIL, password_hash: await hashPassword(DEMO_PASSWORD),
  first_name: "Aanya", last_name: "Kapoor", username: "aanya", avatar: null, theme: { color: "purple", font: "geist" },
});
const blankUser = (u: UserPatch): UserRow => ({
  email: null, password_hash: null, first_name: "", last_name: "", username: null, avatar: null,
  theme: { color: "purple", font: "geist" }, ...u, id: randomUUID(),
});

/* ---------- In-memory store: used when no database is configured ---------- */

function memoryStore(): Store {
  const users = new Map<string, UserRow>();
  const spaces = new Map<string, WorkspaceRow>();
  const bookings = new Map<string, Booking[]>();
  const otps = new Map<string, OtpRow>();
  const ready = demoUser().then((u) => users.set(u.id, u));
  const find = (by: keyof UserRow, v: string) => [...users.values()].find((u) => u[by] === v) ?? null;
  const assertFree = (id: string, p: UserPatch) => {
    for (const k of ["email", "username"] as const) {
      const v = p[k];
      const owner = v ? find(k, v) : null;
      if (owner && owner.id !== id) throw new TakenError(k);
    }
  };
  return {
    async findUser(by, v) { await ready; return find(by, v); },
    async createUser(p) { await ready; const u = blankUser(p); assertFree(u.id, p); users.set(u.id, u); return u; },
    async updateUser(id, p) { const u = users.get(id); if (!u) return null; assertFree(id, p); Object.assign(u, p); return u; },
    async getWorkspace(id) { return spaces.get(id) ?? null; },
    async createWorkspace(id, user_id, bookings_ready) {
      const existing = spaces.get(id);
      if (existing) return existing;
      const w = { id, user_id, bookings_ready, availability: seedAvailability() };
      spaces.set(id, w); bookings.set(id, seedBookings());
      return w;
    },
    async saveAvailability(id, a) { const w = spaces.get(id); if (w) { w.availability = a; w.bookings_ready = true; } },
    async listBookings(ws) { return bookings.get(ws) ?? []; },
    async moveBooking(ws, id, from, p) {
      const b = bookings.get(ws)?.find((x) => x.id === id);
      return b && b.status === from ? Object.assign(b, p) : null;
    },
    async putOtp(o) { otps.set(o.phone, o); },
    async tryOtp(phone) { const o = otps.get(phone); if (!o) return null; o.attempts++; return { ...o }; },
    async deleteOtp(phone) { otps.delete(phone); },
  };
}

/* ---------- Postgres store: Supabase, Neon or any other PostgreSQL ---------- */

function postgresStore(url: string): Store {
  // `prepare: false` is needed by Supabase's transaction pooler (port 6543).
  const sql = postgres(url, { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 10, onnotice: () => {} });
  let setup: Promise<void> | null = null;
  // True once the tables exist and are locked down. The setup is one transaction, so its last table speaks for all.
  const isSetUp = async (q: postgres.Sql | postgres.TransactionSql) => {
    const [t] = await q<{ ok: boolean }[]>`select coalesce((select relrowsecurity from pg_class where oid = to_regclass('app_otps')), false) as ok`;
    return t.ok && (await q`select 1 from app_users where id = ${DEMO_USER_ID}`).length > 0;
  };
  const init = async () => {
    // Changing tables locks them. Vercel starts new copies of the app at any time, so only do it when needed,
    // or it can deadlock with visitors already using the site.
    if (await isSetUp(sql)) return;
    const schema = await readFile(path.join(process.cwd(), "backend", "schema.sql"), "utf8");
    await sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(482916)`; // two cold starts must not create tables at once
      if (await isSetUp(tx)) return; // another copy finished while we waited
      await tx.unsafe(schema);
      const u = await demoUser();
      await tx`insert into app_users (id, email, password_hash, first_name, last_name, username)
               values (${u.id}, ${u.email}, ${u.password_hash}, ${u.first_name}, ${u.last_name}, ${u.username})
               on conflict (id) do nothing`;
    });
  };
  const db = async () => { await (setup ??= init().catch((e) => { setup = null; throw e; })); return sql; };
  const taken = (e: unknown): never => {
    if (e && typeof e === "object" && "code" in e && e.code === "23505") throw new TakenError();
    throw e;
  };
  const json = (v: unknown) => sql.json(v as postgres.JSONValue);
  const cols = (p: UserPatch) => {
    const { theme, ...rest } = p;
    return theme ? { ...rest, theme: json(theme) } : rest;
  };
  return {
    async findUser(by, v) { const s = await db(); return (await s<UserRow[]>`select * from app_users where ${s(by)} = ${v}`)[0] ?? null; },
    async createUser(p) {
      const s = await db();
      return (await s<UserRow[]>`insert into app_users ${s(cols({ ...p, ...{ id: randomUUID() } } as UserPatch))} returning *`.catch(taken))[0];
    },
    async updateUser(id, p) { const s = await db(); return (await s<UserRow[]>`update app_users set ${s(cols(p))} where id = ${id} returning *`.catch(taken))[0] ?? null; },
    async getWorkspace(id) { const s = await db(); return (await s<WorkspaceRow[]>`select * from app_workspaces where id = ${id}`)[0] ?? null; },
    async createWorkspace(id, userId, isReady) {
      const s = await db();
      await s.begin(async (tx) => {
        await tx`delete from app_workspaces where user_id = ${DEMO_USER_ID} and created_at < now() - interval '7 days'`;
        const made = await tx`insert into app_workspaces (id, user_id, bookings_ready, availability)
          values (${id}, ${userId}, ${isReady}, ${json(seedAvailability())}) on conflict (id) do nothing returning id`;
        if (!made.length) return;
        const rows = seedBookings().map((b) => ({ id: b.id, workspace_id: id, starts_at: b.startsAt, status: b.status, data: json(b) }));
        await tx`insert into app_bookings ${tx(rows as never)}`;
      });
      return (await s<WorkspaceRow[]>`select * from app_workspaces where id = ${id}`)[0];
    },
    async saveAvailability(id, a) { const s = await db(); await s`update app_workspaces set availability = ${json(a)}, bookings_ready = true where id = ${id}`; },
    async listBookings(ws) {
      const s = await db();
      const rows = await s<{ data: Booking; status: Booking["status"] }[]>`select data, status from app_bookings where workspace_id = ${ws} order by starts_at`;
      return rows.map((r) => ({ ...r.data, status: r.status }));
    },
    async moveBooking(ws, id, from, p) {
      const s = await db();
      const [r] = await s<{ data: Booking }[]>`update app_bookings set status = ${p.status ?? from}, data = data || ${json(p)}
        where workspace_id = ${ws} and id = ${id} and status = ${from} returning data`;
      return r?.data ?? null;
    },
    async putOtp(o) {
      const s = await db();
      await s`insert into app_otps (phone, code_hash, attempts, expires_at) values (${o.phone}, ${o.code_hash}, 0, ${o.expires_at})
              on conflict (phone) do update set code_hash = excluded.code_hash, attempts = 0, expires_at = excluded.expires_at`;
    },
    async tryOtp(phone) { const s = await db(); return (await s<OtpRow[]>`update app_otps set attempts = attempts + 1 where phone = ${phone} returning *`)[0] ?? null; },
    async deleteOtp(phone) { const s = await db(); await s`delete from app_otps where phone = ${phone}`; },
  };
}

/** Supabase on Vercel fills POSTGRES_URL; DATABASE_URL is the name to use everywhere else. */
export const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

const g = globalThis as unknown as { __store?: Store };
export const store = (): Store => (g.__store ??= databaseUrl() ? postgresStore(databaseUrl()) : memoryStore());
