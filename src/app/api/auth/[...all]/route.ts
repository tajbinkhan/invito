import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

// Better Auth's HTTP endpoints (sign-up, sign-in, sign-out, Google callback).
export const { GET, POST } = toNextJsHandler(auth);
