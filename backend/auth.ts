import "server-only";
import { DEMO_EMAIL, DEMO_OTP } from "@/shared/demo";
import { formatPhone, isEmail, isStrongPassword, isUsername, normalizePhone } from "@/shared/validate";
import { checkPassword, digest, hashPassword, sign, verify } from "./crypto";
import { ApiError } from "./http";
import { isDemoUser, startSession } from "./session";
import { store, TakenError, type UserRow } from "./store";

const cleanEmail = (v: string) => {
  const e = v.trim().toLowerCase();
  if (!isEmail(e)) throw new ApiError(400, "Please enter a valid email address.", "email");
  return e;
};
const cleanPassword = (v: string) => {
  if (!isStrongPassword(v)) throw new ApiError(400, "Password must be 8+ characters and include a letter, a number, and a symbol.", "password");
  return v;
};
export const nextStep = (u: UserRow) => (u.username ? "/bookings" : "/onboarding/profile");

export const emailExists = async (email: string) => ({ exists: !!(await store().findUser("email", cleanEmail(email))) });

export async function login(email: string, password: string) {
  const user = await store().findUser("email", cleanEmail(email));
  if (!user || !(await checkPassword(password, user.password_hash))) throw new ApiError(401, "Incorrect password. Try again or reset it.", "password");
  await startSession(user);
  return { next: nextStep(user) };
}

export async function signup(email: string, password: string) {
  try {
    const user = await store().createUser({ email: cleanEmail(email), password_hash: await hashPassword(cleanPassword(password)) });
    await startSession(user);
    return { next: nextStep(user) };
  } catch (e) {
    if (e instanceof TakenError) throw new ApiError(409, "This email already has an account. Please log in.", "email");
    throw e;
  }
}

/** Google and Apple need paid or verified developer accounts, so these buttons open the demo account. */
export async function demoLogin() {
  const user = await store().findUser("email", DEMO_EMAIL);
  if (!user) throw new ApiError(500, "The demo account is missing.");
  await startSession(user);
  return { next: nextStep(user) };
}

/* Mobile sign-in. No SMS provider is connected, so the code is fixed and shown on screen. Because
   anyone could "verify" any number that way, a verified number always opens a brand new account. */
const cleanPhone = (v: string) => {
  const p = normalizePhone(v);
  if (!p) throw new ApiError(400, "Please enter a valid mobile number.", "phone");
  return p;
};
export async function sendOtp(phone: string) {
  const p = cleanPhone(phone);
  await store().putOtp({ phone: p, code_hash: digest(`${p}:${DEMO_OTP}`), attempts: 0, expires_at: new Date(Date.now() + 10 * 60_000) });
  return { phone: formatPhone(p), demoCode: DEMO_OTP };
}
export async function verifyOtp(phone: string, code: string) {
  const p = cleanPhone(phone);
  const row = await store().tryOtp(p);
  if (!row || row.expires_at.getTime() < Date.now()) throw new ApiError(400, "This code has expired. Please request a new one.", "code");
  if (row.attempts > 5) throw new ApiError(429, "Too many wrong codes. Please request a new one.", "code");
  if (row.code_hash !== digest(`${p}:${code}`)) throw new ApiError(400, "That code didn't match. Try again.", "code");
  await store().deleteOtp(p);
  const user = await store().createUser({});
  await startSession(user);
  return { next: nextStep(user) };
}

/* Password reset. The link carries a signed token that stops working once the password changes. */
export async function requestReset(email: string, origin: string) {
  const user = await store().findUser("email", cleanEmail(email));
  const emailOn = !!process.env.RESEND_API_KEY;
  if (!user?.email) return { emailed: emailOn };
  const link = `${origin}/login?reset=${sign({ reset: user.id, h: digest(user.password_hash ?? "") }, 60 * 60)}`;
  // Only the public demo account may see its link on screen. For anyone else that would be a way in.
  if (isDemoUser(user)) return { emailed: false, demoLink: link };
  if (emailOn) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Creators.app <onboarding@resend.dev>", to: user.email, subject: "Reset your Creators.app password",
        text: `Open this link to choose a new password. It works for 1 hour.\n\n${link}\n\nIf you did not ask for this, ignore this email.`,
      }),
    });
    if (!r.ok) { console.error("Resend refused the email", r.status); throw new ApiError(502, "We couldn't send the email. Please try again."); }
  }
  return { emailed: emailOn };
}

async function userFromResetToken(token: string) {
  const t = verify<{ reset: string; h: string }>(token);
  const user = t?.reset ? await store().findUser("id", t.reset) : null;
  if (!user || t?.h !== digest(user.password_hash ?? "")) throw new ApiError(400, "This reset link has expired. Please request a new one.", "token");
  return user;
}
export const checkReset = async (token: string) => ({ email: (await userFromResetToken(token)).email });
export async function confirmReset(token: string, password: string) {
  const user = await userFromResetToken(token);
  const hash = await hashPassword(cleanPassword(password));
  // The demo account is shared, so its password never really changes.
  if (!isDemoUser(user)) await store().updateUser(user.id, { password_hash: hash });
  await startSession(user);
  return { next: nextStep(user) };
}

/* Profile */
export async function usernameStatus(raw: string, first: string, last: string, selfId: string) {
  const username = raw.trim().toLowerCase();
  if (!isUsername(username)) return { ok: false, error: "Use 3–30 letters, numbers, dots or underscores.", suggestions: [] };
  const free = async (u: string) => { const o = await store().findUser("username", u); return !o || o.id === selfId; };
  if (await free(username)) return { ok: true, suggestions: [] };
  const slug = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
  const l = slug(last);
  const ideas = [l && `${username}.${l}`, l && `${username}_${l[0]}`, `its${username}`, `${username}.live`, `${username}_official`].filter((u): u is string => !!u && isUsername(u));
  const ok = await Promise.all(ideas.map(free));
  return { ok: false, error: "This username is already taken.", suggestions: ideas.filter((_, i) => ok[i]).slice(0, 3) };
}

const COLORS = ["purple", "charcoal", "orange", "red"], FONTS = ["geist", "figtree", "dm-sans", "urbanist"];
export async function saveTheme(user: UserRow, color: string, font: string) {
  if (!COLORS.includes(color) || !FONTS.includes(font)) throw new ApiError(400, "Unknown colour or font.");
  if (!isDemoUser(user)) await store().updateUser(user.id, { theme: { color, font } });
  return { ok: true };
}

export async function saveProfile(user: UserRow, p: { first: string; last: string; username: string; avatar: string }) {
  const first_name = p.first.trim(), last_name = p.last.trim(), username = p.username.trim().toLowerCase();
  if (!first_name) throw new ApiError(400, "Please enter your first name.", "firstName");
  if (!last_name) throw new ApiError(400, "Please enter your last name.", "lastName");
  if (!p.avatar && !isDemoUser(user)) throw new ApiError(400, "A profile photo is required", "avatar");
  if (p.avatar && !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(p.avatar)) throw new ApiError(400, "Please use a PNG or JPG image.", "avatar");
  const s = await usernameStatus(username, first_name, last_name, user.id);
  if (!s.ok) throw new ApiError(409, s.error ?? "This username is already taken.", "username");
  if (isDemoUser(user)) return { next: "/onboarding/website" };
  try { await store().updateUser(user.id, { first_name, last_name, username, avatar: p.avatar || null }); }
  catch (e) { if (e instanceof TakenError) throw new ApiError(409, "This username is already taken.", "username"); throw e; }
  return { next: "/onboarding/website" };
}
