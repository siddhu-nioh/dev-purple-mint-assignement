import { authed, str } from "@/backend/http";
import { saveProfile, saveTheme } from "@/backend/auth";
export const PUT = authed(({ user }, b) => saveProfile(user, {
  first: str(b, "firstName", 60), last: str(b, "lastName", 60), username: str(b, "username", 30), avatar: str(b, "avatar", 700_000),
}));
export const PATCH = authed(({ user }, b) => saveTheme(user, str(b, "color"), str(b, "font")));
