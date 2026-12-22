export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && v.length <= 254;

export const isStrongPassword = (v: string) =>
  v.length >= 8 && v.length <= 128 && /[a-z]/i.test(v) && /\d/.test(v) && /[^a-z0-9\s]/i.test(v);

export const isUsername = (v: string) => /^[a-z0-9](?:[a-z0-9._]{1,28})[a-z0-9_]$/.test(v);

/** Returns +<digits>, or null when it is not a usable mobile number. Ten digits are read as Indian. */
export function normalizePhone(v: string): string | null {
  const raw = v.replace(/[\s()-]/g, "");
  if (/^[6-9]\d{9}$/.test(raw)) return `+91${raw}`;
  if (/^\+91\d+$/.test(raw)) return /^\+91[6-9]\d{9}$/.test(raw) ? raw : null;
  return /^\+[1-9]\d{7,14}$/.test(raw) ? raw : null;
}

export function formatPhone(p: string): string {
  const m = p.match(/^\+91(\d{5})(\d{5})$/);
  return m ? `+91 ${m[1]} ${m[2]}` : p;
}
