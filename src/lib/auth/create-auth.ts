import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import * as schema from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";
import type { SendAuthEmail } from "@/lib/email/auth-email";

import { emailVerifiedPath, resetPasswordPath } from "./auth-paths";

export type AuthDeps = {
	db: Database;
	baseURL: string;
	secret: string;
	google: { clientId: string; clientSecret: string };
	sendEmail: SendAuthEmail;
};

// Points an email link's callback at our own page, whatever the request that
// triggered the email asked for.
function withCallback(url: string, callbackPath: string): string {
	const link = new URL(url);
	link.searchParams.set("callbackURL", callbackPath);
	return link.toString();
}

// Builds the Better Auth server. It takes every dependency as an argument, so
// tests pass a PGlite database and the app passes Neon, Resend and env values
// (see `src/lib/auth/index.ts`).
export function createAuth({ db, baseURL, secret, google, sendEmail }: AuthDeps) {
	return betterAuth({
		// An https:// baseURL makes Better Auth set Secure, __Secure- prefixed
		// cookies. The env schema requires https in production.
		baseURL,
		secret,
		database: drizzleAdapter(db, { provider: "pg", schema }),
		emailAndPassword: {
			enabled: true,
			minPasswordLength: 8,
			maxPasswordLength: 128,
			// No session until the host opens the link in the verification email.
			requireEmailVerification: true,
			// A reset signs every other device out.
			revokeSessionsOnPasswordReset: true,
			sendResetPassword: async ({ user, url }) => {
				await sendEmail({
					to: user.email,
					kind: "reset-password",
					url: withCallback(url, resetPasswordPath)
				});
			}
		},
		emailVerification: {
			sendOnSignUp: true,
			// An unverified host who tries to sign in gets a fresh link.
			sendOnSignIn: true,
			autoSignInAfterVerification: true,
			sendVerificationEmail: async ({ user, url }) => {
				await sendEmail({
					to: user.email,
					kind: "verify-email",
					url: withCallback(url, emailVerifiedPath)
				});
			}
		},
		socialProviders: {
			google: { clientId: google.clientId, clientSecret: google.clientSecret }
		},
		// Better Auth 1.7 links a Google sign-in into an existing user with the
		// same email only when that user has verified the email
		// (`account.accountLinking.requireLocalEmailVerified`, on by default).
		// That stops someone who signs up first with another person's address
		// from getting into their account later. The test in
		// create-auth.test.ts ("pre-registered") guards it; keep it passing.
		// nextCookies must stay the last plugin.
		plugins: [nextCookies()]
	});
}

export type Auth = ReturnType<typeof createAuth>;
