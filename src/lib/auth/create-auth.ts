import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import * as schema from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

export type AuthDeps = {
	db: Database;
	baseURL: string;
	secret: string;
	google: { clientId: string; clientSecret: string };
};

// Builds the Better Auth server. It takes every dependency as an argument, so
// tests pass a PGlite database and the app passes Neon and env values (see
// `src/lib/auth/index.ts`). Email verification and password reset go in
// `emailAndPassword` and `emailVerification` here.
export function createAuth({ db, baseURL, secret, google }: AuthDeps) {
	return betterAuth({
		baseURL,
		secret,
		database: drizzleAdapter(db, { provider: "pg", schema }),
		emailAndPassword: {
			enabled: true,
			minPasswordLength: 8,
			maxPasswordLength: 128
		},
		socialProviders: {
			google: { clientId: google.clientId, clientSecret: google.clientSecret }
		},
		// nextCookies must stay the last plugin.
		plugins: [nextCookies()]
	});
}

export type Auth = ReturnType<typeof createAuth>;
