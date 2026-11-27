import { serverEnv } from "@/lib/env/server";

/**
 * The app's own URL, which full invitation links and link preview pictures
 * start with. Server only: it reads the server environment.
 */
export const appUrl = serverEnv.BETTER_AUTH_URL;
