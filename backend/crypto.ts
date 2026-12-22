import "server-only";
import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(pw, salt, 32)).toString("hex")}`;
}

export async function checkPassword(pw: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(await scrypt(pw, Buffer.from(salt, "hex"), 32), Buffer.from(hash, "hex"));
}

/**
 * AUTH_SECRET signs the session cookie. When it is missing we derive a secret from the
 * database URL (itself a secret). With neither, the app holds no real data, only demo data.
 */
function secret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const db = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  return db ? createHash("sha256").update(`auth:${db}`).digest("hex") : "demo-mode-only";
}

const mac = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

export const digest = (v: string) => mac(`digest:${v}`);

export function sign(data: object, ttlSeconds: number): string {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Math.floor(Date.now() / 1000) + ttlSeconds })).toString("base64url");
  return `${body}.${mac(body)}`;
}

export function verify<T>(token: string | undefined | null): T | null {
  const [body, sig] = (token ?? "").split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    return data.exp > Date.now() / 1000 ? (data as T) : null;
  } catch { return null; }
}
