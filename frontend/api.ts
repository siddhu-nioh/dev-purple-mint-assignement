export class RequestError extends Error {
  constructor(message: string, public status: number, public field?: string) { super(message); }
}

/** Calls one of our API routes. Every failure becomes a RequestError with a message we can show. */
export async function api<T>(path: string, method: "GET" | "POST" | "PUT" | "PATCH" = "GET", body?: object): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, method === "GET" ? { cache: "no-store" } : { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  } catch {
    throw new RequestError("You seem to be offline. Check your connection and try again.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    if (res.status === 401 && !path.startsWith("auth/")) window.location.href = "/login";
    throw new RequestError(data?.error ?? "Something went wrong. Please try again.", res.status, data?.field);
  }
  return data as T;
}

export const messageOf = (e: unknown) => (e instanceof RequestError ? e.message : "Something went wrong. Please try again.");
