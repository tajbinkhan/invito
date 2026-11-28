import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";

import * as schema from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";
import type { SendAuthEmail } from "@/lib/email/auth-email";

import {
	afterSignInPath,
	emailChangeConfirmedPath,
	emailChangedPath,
	emailVerifiedPath,
	resetPasswordPath,
	signInLinkExpiresInMinutes,
	signInLinkPath
} from "./auth-paths";

export type AuthDeps = {
	db: Database;
	baseURL: string;
	secret: string;
	google: { clientId: string; clientSecret: string };
	sendEmail: SendAuthEmail;
};

// Points an email link's callback at our own page, whatever the request that
// triggered the email asked for.
function withCallback(url: string, callbackPath: string, errorCallbackPath?: string): string {
	const link = new URL(url);
	link.searchParams.set("callbackURL", callbackPath);
	if (errorCallbackPath) {
		link.searchParams.set("errorCallbackURL", errorCallbackPath);
	}
	return link.toString();
}

// A non-empty string field of a request body, which the hooks read before the
// endpoint has checked the body.
function stringInBody(body: unknown, key: string): string | undefined {
	if (typeof body !== "object" || body === null) return undefined;
	const value: unknown = Reflect.get(body, key);
	return typeof value === "string" && value.length > 0 ? value : undefined;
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
				// Better Auth also sends this email for the second step of an email
				// change, with the new address in `user.email`. That is the only time
				// it sends it to a verified user: sign-up and sign-in send it to
				// unverified ones only.
				if (user.emailVerified) {
					await sendEmail({
						to: user.email,
						kind: "verify-new-email",
						url: withCallback(url, emailChangedPath)
					});
					return;
				}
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
		user: {
			// Lets a host delete their own account from /account. Deleting the user
			// row cascades to their sessions, accounts, events, guests and RSVPs.
			// A host with a password must send it. A host without one (Google only)
			// can delete only from a session younger than `session.freshAge` (one
			// day by default); an older session gets SESSION_EXPIRED.
			deleteUser: { enabled: true },
			// Changing the email takes two links. The first goes to the current
			// address, so a stolen session cookie alone cannot move the account to
			// another inbox. Opening it sends the second to the new address (through
			// sendVerificationEmail above), and opening that changes the email.
			changeEmail: {
				enabled: true,
				sendChangeEmailConfirmation: async ({ user, newEmail, url }) => {
					await sendEmail({
						to: user.email,
						kind: "confirm-email-change",
						newEmail,
						url: withCallback(url, emailChangeConfirmedPath)
					});
				}
			}
		},
		hooks: {
			before: createAuthMiddleware(async ctx => {
				if (ctx.path === "/change-email") {
					// Better Auth answers success for an address another account uses but
					// sends no email, which leaves the host waiting for a link that never
					// comes. Say so instead. Sign-up already tells anyone which addresses
					// are taken, so this gives away nothing new. Only a signed-in host
					// gets the answer; the endpoint refuses everyone else.
					const newEmail = stringInBody(ctx.body, "newEmail")?.toLowerCase();
					if (!newEmail) return;
					const session = await getSessionFromCtx(ctx);
					if (!session || session.user.email.toLowerCase() === newEmail) return;
					const taken = await ctx.context.internalAdapter.findUserByEmail(newEmail);
					if (taken) {
						throw new APIError("BAD_REQUEST", {
							code: "EMAIL_TAKEN",
							message: "Another account uses this email."
						});
					}
					return;
				}
				if (ctx.path !== "/delete-user") return;
				// Better Auth deletes from a fresh session without the password, so a
				// stolen cookie could delete a host who has one. Require it here; the
				// endpoint itself then checks that it is right.
				if (stringInBody(ctx.body, "password")) return;
				const session = await getSessionFromCtx(ctx);
				if (!session) return;
				const account = await ctx.context.internalAdapter.findCredentialAccount(session.user.id);
				if (account?.password) {
					throw new APIError("BAD_REQUEST", {
						code: "PASSWORD_REQUIRED",
						message: "Enter your password to delete your account."
					});
				}
			})
		},
		// Better Auth 1.7 links a Google sign-in into an existing user with the
		// same email only when that user has verified the email
		// (`account.accountLinking.requireLocalEmailVerified`, on by default).
		// That stops someone who signs up first with another person's address
		// from getting into their account later. The test in
		// create-auth.test.ts ("pre-registered") guards it; keep it passing.
		plugins: [
			// "Email me a sign-in link". It signs in existing hosts only: a new host
			// signs up with Google or email and password, so every account has a name.
			// A link to an unverified account strips that account's password and
			// sessions before it signs in (Better Auth's revokeUnprovenAccountAccess),
			// so a pre-registered address gives the person who registered it nothing.
			magicLink({
				disableSignUp: true,
				expiresIn: signInLinkExpiresInMinutes * 60,
				// The database keeps a hash, so a leaked verification table opens nothing.
				storeToken: "hashed",
				sendMagicLink: async ({ email, url }, ctx) => {
					// An address without an account gets no email and an error the form
					// shows, with a way to create the account. Sign-up already tells
					// anyone which addresses are taken, so this gives away nothing new.
					const found = await ctx?.context.internalAdapter.findUserByEmail(email);
					if (!found) {
						throw new APIError("NOT_FOUND", {
							code: "NO_ACCOUNT_FOR_EMAIL",
							message: "No account uses this email."
						});
					}
					await sendEmail({
						to: email,
						kind: "sign-in-link",
						url: withCallback(url, afterSignInPath, signInLinkPath)
					});
				}
			}),
			// nextCookies must stay the last plugin.
			nextCookies()
		]
	});
}

export type Auth = ReturnType<typeof createAuth>;
