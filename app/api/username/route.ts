import { authed, str } from "@/backend/http";
import { usernameStatus } from "@/backend/auth";
export const POST = authed(({ user }, b) => usernameStatus(str(b, "username", 60), str(b, "firstName", 60), str(b, "lastName", 60), user.id));
