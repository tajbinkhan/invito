// @vitest-environment node
import { type TestDb, createTestDb } from "../../../test/db";
import { buildEventDetails } from "../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../test/factories/guest.factory";
import { type GoogleProfile, mockGoogleSignIn } from "../../../test/mocks/google";
import { type SentEmail, captureResendEmails, linkIn } from "../../../test/mocks/resend";
import { eq, inArray } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type Auth, createAuth } from "@/lib/auth/create-auth";
import { getHostFromHeaders } from "@/lib/auth/get-host";
import { event, guest, rsvp, user } from "@/lib/db/schema";
import { createAuthEmailSender } from "@/lib/email/auth-email";

import { createInvitations } from "@/features/invitations/utils/invitations";

const baseURL = "http://localhost:3000";

// The real Resend-backed sender. MSW answers its requests (test/mocks/resend.ts).
const sendEmail = createAuthEmailSender({
	apiKey: "re_test_key",
	from: "Invito <auth@example.test>"
});

function buildAuth(testDb: TestDb, url = baseURL): Auth {
	return createAuth({
		db: testDb.db,
		baseURL: url,
		secret: "test-secret-that-is-at-least-32-characters",
		google: { clientId: "test-client-id", clientSecret: "test-client-secret" },
		sendEmail
	});
}

const password = "password123";

// Signs up and follows the link in the verification email.
async function signUpAndVerify(auth: Auth, email: string): Promise<void> {
	const sent = captureResendEmails();
	await auth.api.signUpEmail({ body: { name: "Host", email, password } });
	const response = await auth.handler(new Request(linkIn(sent[0])));
	expect(response.status).toBe(302);
}

async function signInAndGetCookie(auth: Auth, email: string, pw = password): Promise<string> {
	const response = await auth.api.signInEmail({ body: { email, password: pw }, asResponse: true });
	const setCookie = response.headers.get("set-cookie") ?? "";
	return setCookie.split(";")[0];
}

async function signUpAndGetCookie(auth: Auth, email: string): Promise<string> {
	await signUpAndVerify(auth, email);
	return signInAndGetCookie(auth, email);
}

describe("getHostFromHeaders", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
	});

	afterEach(async () => {
		await testDb.close();
	});

	it("should return the signed-in host when the request has a session cookie", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");

		const host = await getHostFromHeaders(auth, new Headers({ cookie }));

		expect(host).toEqual({
			id: expect.any(String),
			name: "Host",
			email: "amina@example.com"
		});
	});

	it("should return a different host for each signed-in account", async () => {
		const firstCookie = await signUpAndGetCookie(auth, "first@example.com");
		const secondCookie = await signUpAndGetCookie(auth, "second@example.com");

		const first = await getHostFromHeaders(auth, new Headers({ cookie: firstCookie }));
		const second = await getHostFromHeaders(auth, new Headers({ cookie: secondCookie }));

		expect(first?.email).toBe("first@example.com");
		expect(second?.email).toBe("second@example.com");
		expect(first?.id).not.toBe(second?.id);
	});

	it.each([
		["no cookie", new Headers()],
		["a forged cookie", new Headers({ cookie: "better-auth.session_token=forged.value" })]
	])("should return null when the request has %s", async (_label, headers) => {
		const host = await getHostFromHeaders(auth, headers);

		expect(host).toBeNull();
	});

	it("should return null when the host has signed out", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");
		await auth.api.signOut({ headers: new Headers({ cookie }) });

		const host = await getHostFromHeaders(auth, new Headers({ cookie }));

		expect(host).toBeNull();
	});
});

describe("createAuth email verification", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
	});

	afterEach(async () => {
		await testDb.close();
	});

	it("should send one verification email to the new host when they sign up with email", async () => {
		const sent = captureResendEmails();

		await auth.api.signUpEmail({ body: { name: "Amina", email: "amina@example.com", password } });

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			from: "Invito <auth@example.test>",
			to: "amina@example.com",
			subject: "Verify your email for Invito"
		});
		expect(linkIn(sent[0])).toMatch(/^http:\/\/localhost:3000\/api\/auth\/verify-email\?token=/);
	});

	it("should refuse to sign in when the host has not verified their email", async () => {
		await auth.api.signUpEmail({ body: { name: "Amina", email: "amina@example.com", password } });

		const signIn = auth.api.signInEmail({ body: { email: "amina@example.com", password } });

		await expect(signIn).rejects.toMatchObject({ body: { code: "EMAIL_NOT_VERIFIED" } });
	});

	it("should verify the address and sign the host in when they open the link in the email", async () => {
		const sent = captureResendEmails();
		await auth.api.signUpEmail({ body: { name: "Amina", email: "amina@example.com", password } });

		const response = await auth.handler(new Request(linkIn(sent[0])));

		expect(response.status).toBe(302);
		expect(response.headers.get("location")).toBe("/email-verified");
		const cookie = (response.headers.get("set-cookie") ?? "").split(";")[0];
		const host = await getHostFromHeaders(auth, new Headers({ cookie }));
		expect(host?.email).toBe("amina@example.com");
		await expect(
			auth.api.signInEmail({ body: { email: "amina@example.com", password } })
		).resolves.toMatchObject({ user: { email: "amina@example.com", emailVerified: true } });
	});

	it("should send the host back to the result page with an error when the link is not valid", async () => {
		const response = await auth.handler(
			new Request(
				`${baseURL}/api/auth/verify-email?token=not-a-token&callbackURL=%2Femail-verified`
			)
		);

		expect(response.status).toBe(302);
		expect(response.headers.get("location")).toBe("/email-verified?error=INVALID_TOKEN");
	});

	it("should send a new verification email when an unverified host tries to sign in", async () => {
		await auth.api.signUpEmail({ body: { name: "Amina", email: "amina@example.com", password } });
		const sent = captureResendEmails();

		await auth.api.signInEmail({ body: { email: "amina@example.com", password } }).catch(() => {});

		expect(sent).toHaveLength(1);
		expect(sent[0].to).toBe("amina@example.com");
	});

	it("should point the link at the result page whatever callback the request asked for", async () => {
		const sent = captureResendEmails();

		await auth.api.signUpEmail({
			body: { name: "Amina", email: "amina@example.com", password, callbackURL: "/events" }
		});

		expect(new URL(linkIn(sent[0])).searchParams.get("callbackURL")).toBe("/email-verified");
	});
});

describe("createAuth email sign-up", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
	});

	afterEach(async () => {
		await testDb.close();
	});

	it("should not reveal that an email is registered when someone signs up with it again", async () => {
		await auth.api.signUpEmail({ body: { name: "Host", email: "amina@example.com", password } });
		const sent = captureResendEmails();

		const again = await auth.api.signUpEmail({
			body: { name: "Someone", email: "amina@example.com", password: "another-password" }
		});

		expect(again.token).toBeNull();
		expect(sent).toHaveLength(0);
	});
});

describe("createAuth password reset", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
		await signUpAndVerify(auth, "amina@example.com");
	});

	afterEach(async () => {
		await testDb.close();
	});

	async function requestReset(email: string) {
		const sent = captureResendEmails();
		await auth.api.requestPasswordReset({ body: { email, redirectTo: "/somewhere-else" } });
		return sent;
	}

	async function tokenFromLink(email: SentEmail): Promise<string> {
		const response = await auth.handler(new Request(linkIn(email)));
		const location = new URL(response.headers.get("location") ?? "", baseURL);
		return location.searchParams.get("token") ?? "";
	}

	it("should send a reset email to the host when they ask for one", async () => {
		const sent = await requestReset("amina@example.com");

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			to: "amina@example.com",
			subject: "Reset your Invito password"
		});
	});

	it("should send no email when the address has no account", async () => {
		const sent = await requestReset("nobody@example.com");

		expect(sent).toHaveLength(0);
	});

	it("should open the reset page with the token when the host follows the link", async () => {
		const [email] = await requestReset("amina@example.com");

		const response = await auth.handler(new Request(linkIn(email)));

		expect(response.status).toBe(302);
		expect(response.headers.get("location")).toMatch(
			/^http:\/\/localhost:3000\/reset-password\?token=[\w-]+$/
		);
	});

	it("should let the host sign in with the new password when they reset it from the link", async () => {
		const [email] = await requestReset("amina@example.com");
		const token = await tokenFromLink(email);

		await auth.api.resetPassword({ body: { token, newPassword: "a-new-password" } });

		await expect(
			auth.api.signInEmail({ body: { email: "amina@example.com", password: "a-new-password" } })
		).resolves.toMatchObject({ user: { email: "amina@example.com" } });
		await expect(
			auth.api.signInEmail({ body: { email: "amina@example.com", password } })
		).rejects.toMatchObject({ body: { code: "INVALID_EMAIL_OR_PASSWORD" } });
	});

	it("should refuse a reset when the token is not valid", async () => {
		const reset = auth.api.resetPassword({
			body: { token: "not-a-token", newPassword: "a-new-password" }
		});

		await expect(reset).rejects.toMatchObject({ body: { code: "INVALID_TOKEN" } });
	});

	it("should sign the host out everywhere when they reset their password", async () => {
		const cookie = await signInAndGetCookie(auth, "amina@example.com");
		const [email] = await requestReset("amina@example.com");
		const token = await tokenFromLink(email);

		await auth.api.resetPassword({ body: { token, newPassword: "a-new-password" } });

		expect(await getHostFromHeaders(auth, new Headers({ cookie }))).toBeNull();
	});
});

describe("createAuth sign-in link", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
	});

	afterEach(async () => {
		vi.useRealTimers();
		await testDb.close();
	});

	async function requestSignInLink(email: string, callbackURL = "/events") {
		const sent = captureResendEmails();
		const result = await auth.api.signInMagicLink({
			body: { email, callbackURL, errorCallbackURL: "/sign-in-link" },
			headers: new Headers()
		});
		return { sent, result };
	}

	it("should send a sign-in link to the host when they ask for one", async () => {
		await signUpAndVerify(auth, "amina@example.com");

		const { sent } = await requestSignInLink("amina@example.com");

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			from: "Invito <auth@example.test>",
			to: "amina@example.com",
			subject: "Your Invito sign-in link"
		});
		expect(linkIn(sent[0])).toMatch(
			/^http:\/\/localhost:3000\/api\/auth\/magic-link\/verify\?token=/
		);
	});

	it("should send no email and refuse with a no-account error when the address has no account", async () => {
		const sent = captureResendEmails();

		const request = auth.api.signInMagicLink({
			body: { email: "nobody@example.com", callbackURL: "/events" },
			headers: new Headers()
		});

		await expect(request).rejects.toMatchObject({
			statusCode: 404,
			body: { code: "NO_ACCOUNT_FOR_EMAIL" }
		});
		expect(sent).toHaveLength(0);
	});

	it("should sign the host in and open their events when they follow the link", async () => {
		await signUpAndVerify(auth, "amina@example.com");
		const { sent } = await requestSignInLink("amina@example.com");

		const response = await auth.handler(new Request(linkIn(sent[0])));

		expect(response.status).toBe(302);
		expect(response.headers.get("location")).toBe(`${baseURL}/events`);
		const host = await getHostFromHeaders(auth, new Headers({ cookie: cookieHeader(response) }));
		expect(host?.email).toBe("amina@example.com");
	});

	it("should point the link at the events and the link page whatever the request asked for", async () => {
		await signUpAndVerify(auth, "amina@example.com");

		const { sent } = await requestSignInLink("amina@example.com", "https://evil.example/steal");

		const params = new URL(linkIn(sent[0])).searchParams;
		expect(params.get("callbackURL")).toBe("/events");
		expect(params.get("errorCallbackURL")).toBe("/sign-in-link");
	});

	it("should refuse the link and send the host back to the link page when it is used twice", async () => {
		await signUpAndVerify(auth, "amina@example.com");
		const { sent } = await requestSignInLink("amina@example.com");
		await auth.handler(new Request(linkIn(sent[0])));

		const again = await auth.handler(new Request(linkIn(sent[0])));

		expect(again.status).toBe(302);
		expect(again.headers.get("location")).toBe(`${baseURL}/sign-in-link?error=INVALID_TOKEN`);
		expect(cookieHeader(again)).not.toMatch(/session_token=[^;]+/);
	});

	it.each([
		["just before", 15 * 60 * 1000 - 1000, `${baseURL}/events`],
		["just after", 15 * 60 * 1000 + 1000, `${baseURL}/sign-in-link?error=INVALID_TOKEN`]
	])(
		"should send the host to the right page when they follow the link %s it expires",
		async (_label, elapsedMs, location) => {
			await signUpAndVerify(auth, "amina@example.com");
			const now = new Date("2026-11-28T10:00:00Z");
			vi.useFakeTimers({ toFake: ["Date"] });
			vi.setSystemTime(now);
			const { sent } = await requestSignInLink("amina@example.com");

			vi.setSystemTime(now.getTime() + elapsedMs);
			const response = await auth.handler(new Request(linkIn(sent[0])));

			expect(response.headers.get("location")).toBe(location);
		}
	);

	it("should strip the password when someone pre-registered the address and the owner signs in by link", async () => {
		// The attacker signs up with the victim's address and never verifies it.
		await auth.api.signUpEmail({
			body: { name: "Attacker", email: "amina@example.com", password: "attacker-password" }
		});
		const { sent } = await requestSignInLink("amina@example.com");

		const response = await auth.handler(new Request(linkIn(sent[0])));

		expect(response.headers.get("location")).toBe(`${baseURL}/events`);
		await expect(
			auth.api.signInEmail({
				body: { email: "amina@example.com", password: "attacker-password" }
			})
		).rejects.toMatchObject({ body: { code: "INVALID_EMAIL_OR_PASSWORD" } });
	});
});

function cookieHeader(response: Response): string {
	return response.headers
		.getSetCookie()
		.map(cookie => cookie.split(";")[0])
		.join("; ");
}

// Runs the whole "Sign in with Google" round trip: start it, then come back
// to the callback as Google would. Google's token endpoint is mocked by MSW.
async function signInWithGoogle(auth: Auth, profile: GoogleProfile): Promise<Response> {
	mockGoogleSignIn(profile);
	const start = await auth.api.signInSocial({
		body: { provider: "google", callbackURL: "/events", errorCallbackURL: "/sign-in" },
		asResponse: true
	});
	const { url } = (await start.json()) as { url: string };
	const state = new URL(url).searchParams.get("state") ?? "";
	return auth.handler(
		new Request(`${baseURL}/api/auth/callback/google?code=google-code&state=${state}`, {
			headers: { cookie: cookieHeader(start) }
		})
	);
}

describe("createAuth Google sign-in", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
	});

	afterEach(async () => {
		await testDb.close();
	});

	const victim: GoogleProfile = {
		sub: "google-user-1",
		email: "amina@example.com",
		emailVerified: true,
		name: "Amina"
	};

	it("should sign a new host in when they use Google for the first time", async () => {
		const response = await signInWithGoogle(auth, victim);

		expect(response.status).toBe(302);
		expect(response.headers.get("location")).toBe("/events");
		const host = await getHostFromHeaders(auth, new Headers({ cookie: cookieHeader(response) }));
		expect(host?.email).toBe("amina@example.com");
	});

	it("should keep the attacker out when someone pre-registered the victim's email before their Google sign-in", async () => {
		// The attacker signs up with the victim's address and never verifies it.
		await auth.api.signUpEmail({
			body: { name: "Attacker", email: "amina@example.com", password: "attacker-password" }
		});

		const response = await signInWithGoogle(auth, victim);

		// Google is not linked into the attacker's row...
		expect(response.headers.get("location")).toMatch(/^\/sign-in\?error=account_not_linked/);
		// ...so the row stays unverified and the attacker's password opens nothing.
		await expect(
			auth.api.signInEmail({
				body: { email: "amina@example.com", password: "attacker-password" }
			})
		).rejects.toMatchObject({ body: { code: "EMAIL_NOT_VERIFIED" } });
	});

	it("should link Google into the host's account when they verified their email first", async () => {
		await signUpAndVerify(auth, "amina@example.com");

		const response = await signInWithGoogle(auth, victim);

		expect(response.headers.get("location")).toBe("/events");
		const host = await getHostFromHeaders(auth, new Headers({ cookie: cookieHeader(response) }));
		expect(host?.email).toBe("amina@example.com");
	});
});

describe("createAuth delete user", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
	});

	afterEach(async () => {
		vi.useRealTimers();
		await testDb.close();
	});

	/** A published event with one guest who has RSVPed, owned by the host. */
	async function giveHostAnEvent(hostId: string) {
		const invitations = createInvitations(testDb.db, {
			now: () => new Date("2026-12-01T10:00:00Z")
		});
		const created = await invitations.createDraftEvent(hostId, buildEventDetails());
		const added = await invitations.addGuest(hostId, created.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		await invitations.publishEvent(hostId, created.id);
		await invitations.submitRsvp(added.guests[0].code, { attending: true, partySize: 2 });
		return { eventId: created.id, guestId: added.guests[0].id };
	}

	async function rowsFor(eventId: string, guestId: string) {
		const [events, guests, rsvps] = await Promise.all([
			testDb.db.select().from(event).where(eq(event.id, eventId)),
			testDb.db.select().from(guest).where(eq(guest.id, guestId)),
			testDb.db
				.select()
				.from(rsvp)
				.where(inArray(rsvp.guestId, [guestId]))
		]);
		return { events: events.length, guests: guests.length, rsvps: rsvps.length };
	}

	it("should remove the host's events, guests and RSVPs and keep another host's when the host deletes their account", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");
		const otherCookie = await signUpAndGetCookie(auth, "other@example.com");
		const host = await getHostFromHeaders(auth, new Headers({ cookie }));
		const other = await getHostFromHeaders(auth, new Headers({ cookie: otherCookie }));
		if (!host || !other) throw new Error("Both hosts should be signed in");
		const own = await giveHostAnEvent(host.id);
		const kept = await giveHostAnEvent(other.id);
		expect(await rowsFor(own.eventId, own.guestId)).toEqual({ events: 1, guests: 1, rsvps: 1 });

		await auth.api.deleteUser({ body: { password }, headers: new Headers({ cookie }) });

		expect(await rowsFor(own.eventId, own.guestId)).toEqual({ events: 0, guests: 0, rsvps: 0 });
		expect(await testDb.db.select().from(user).where(eq(user.id, host.id))).toEqual([]);
		expect(await getHostFromHeaders(auth, new Headers({ cookie }))).toBeNull();
		expect(await rowsFor(kept.eventId, kept.guestId)).toEqual({ events: 1, guests: 1, rsvps: 1 });
	});

	it("should keep the account when the password is wrong", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");

		const remove = auth.api.deleteUser({
			body: { password: "not-the-password" },
			headers: new Headers({ cookie })
		});

		await expect(remove).rejects.toMatchObject({ body: { code: "INVALID_PASSWORD" } });
		expect(await getHostFromHeaders(auth, new Headers({ cookie }))).not.toBeNull();
	});

	// The dialog asks for the password, but a stolen session cookie could call
	// the endpoint directly. Better Auth on its own accepts a fresh session
	// without the password.
	it.each([
		["no password", {}],
		["an empty password", { password: "" }]
	])(
		"should keep the account when a host with a password sends %s from a fresh session",
		async (_label, body) => {
			const cookie = await signUpAndGetCookie(auth, "amina@example.com");

			const remove = auth.api.deleteUser({ body, headers: new Headers({ cookie }) });

			await expect(remove).rejects.toMatchObject({ body: { code: "PASSWORD_REQUIRED" } });
			expect(await getHostFromHeaders(auth, new Headers({ cookie }))).not.toBeNull();
		}
	);

	it("should delete a Google-only host without a password when they signed in recently", async () => {
		const response = await signInWithGoogle(auth, {
			sub: "google-user-1",
			email: "amina@example.com",
			emailVerified: true,
			name: "Amina"
		});
		const headers = new Headers({ cookie: cookieHeader(response) });

		await auth.api.deleteUser({ body: {}, headers });

		expect(await getHostFromHeaders(auth, headers)).toBeNull();
		expect(await testDb.db.select().from(user)).toEqual([]);
	});

	it.each([
		["just under", 24 * 60 * 60 * 1000 - 60 * 1000, true],
		["just over", 24 * 60 * 60 * 1000 + 60 * 1000, false]
	])(
		"should decide by session age when a host without a password deletes %s a day after signing in",
		async (_label, elapsedMs, deleted) => {
			const now = new Date("2026-11-28T10:00:00Z");
			vi.useFakeTimers({ toFake: ["Date"] });
			vi.setSystemTime(now);
			const response = await signInWithGoogle(auth, {
				sub: "google-user-1",
				email: "amina@example.com",
				emailVerified: true,
				name: "Amina"
			});
			const headers = new Headers({ cookie: cookieHeader(response) });

			vi.setSystemTime(now.getTime() + elapsedMs);
			const remove = auth.api.deleteUser({ body: {}, headers });

			if (deleted) {
				await expect(remove).resolves.toMatchObject({ success: true });
			} else {
				await expect(remove).rejects.toMatchObject({ body: { code: "SESSION_EXPIRED" } });
				expect(await testDb.db.select().from(user)).toHaveLength(1);
			}
		}
	);
});

describe("createAuth change email", () => {
	let testDb: TestDb;
	let auth: Auth;

	beforeEach(async () => {
		testDb = await createTestDb();
		auth = buildAuth(testDb);
	});

	afterEach(async () => {
		await testDb.close();
	});

	/** Opens an email link, as the browser does, and returns where it redirects. */
	async function follow(link: string, cookie?: string): Promise<string | null> {
		const headers = cookie ? new Headers({ cookie }) : undefined;
		const response = await auth.handler(new Request(link, { headers }));
		expect(response.status).toBe(302);
		return response.headers.get("location");
	}

	async function storedUser(email: string) {
		const [row] = await testDb.db.select().from(user).where(eq(user.email, email));
		return row;
	}

	it("should email a link to the current address that names the new one when the host asks to change their email", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");
		const sent = captureResendEmails();

		await auth.api.changeEmail({
			body: { newEmail: "amina.new@example.com" },
			headers: new Headers({ cookie })
		});

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			to: "amina@example.com",
			subject: "Confirm the email change for your Invito account"
		});
		expect(sent[0].text).toContain("amina.new@example.com");
		expect(new URL(linkIn(sent[0])).searchParams.get("callbackURL")).toBe(
			"/email-change?step=confirmed"
		);
		expect(await storedUser("amina@example.com")).toBeDefined();
	});

	it("should send the last link to the new address and keep the old email when the host opens the first link", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");
		const sent = captureResendEmails();
		await auth.api.changeEmail({
			body: { newEmail: "amina.new@example.com" },
			headers: new Headers({ cookie })
		});

		const location = await follow(linkIn(sent[0]), cookie);

		expect(location).toBe("/email-change?step=confirmed");
		expect(sent).toHaveLength(2);
		expect(sent[1]).toMatchObject({
			to: "amina.new@example.com",
			subject: "Confirm your new email for Invito"
		});
		expect(new URL(linkIn(sent[1])).searchParams.get("callbackURL")).toBe(
			"/email-change?step=changed"
		);
		expect(await storedUser("amina@example.com")).toBeDefined();
		expect(await storedUser("amina.new@example.com")).toBeUndefined();
	});

	it("should change the email, keep it verified and sign in with it when the host opens the link at the new address", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");
		const sent = captureResendEmails();
		await auth.api.changeEmail({
			body: { newEmail: "amina.new@example.com" },
			headers: new Headers({ cookie })
		});
		await follow(linkIn(sent[0]), cookie);

		const location = await follow(linkIn(sent[1]), cookie);

		expect(location).toBe("/email-change?step=changed");
		expect(await storedUser("amina@example.com")).toBeUndefined();
		expect(await storedUser("amina.new@example.com")).toMatchObject({ emailVerified: true });
		const host = await getHostFromHeaders(auth, new Headers({ cookie }));
		expect(host?.email).toBe("amina.new@example.com");
		const newCookie = await signInAndGetCookie(auth, "amina.new@example.com");
		expect(newCookie).toMatch(/session_token=/);
	});

	it.each([
		["the same case", "other@example.com"],
		["another case", "Other@Example.com"]
	])(
		"should refuse with a taken error and send no email when another account uses the new address in %s",
		async (_label, newEmail) => {
			const cookie = await signUpAndGetCookie(auth, "amina@example.com");
			await signUpAndVerify(auth, "other@example.com");
			const sent = captureResendEmails();

			const change = auth.api.changeEmail({ body: { newEmail }, headers: new Headers({ cookie }) });

			await expect(change).rejects.toMatchObject({ body: { code: "EMAIL_TAKEN" } });
			expect(sent).toHaveLength(0);
		}
	);

	it.each([
		["a free address", "free@example.com"],
		["a taken address", "other@example.com"]
	])(
		"should refuse the same way without saying whether it is taken when no host is signed in and asks for %s",
		async (_label, newEmail) => {
			await signUpAndVerify(auth, "other@example.com");
			const sent = captureResendEmails();

			const change = auth.api.changeEmail({ body: { newEmail }, headers: new Headers() });

			await expect(change).rejects.toMatchObject({ body: { code: "UNAUTHORIZED" } });
			expect(sent).toHaveLength(0);
		}
	);

	it("should send the host back with an error and keep both emails when another account opens the first link", async () => {
		const cookie = await signUpAndGetCookie(auth, "amina@example.com");
		const otherCookie = await signUpAndGetCookie(auth, "other@example.com");
		const sent = captureResendEmails();
		await auth.api.changeEmail({
			body: { newEmail: "amina.new@example.com" },
			headers: new Headers({ cookie })
		});

		const location = await follow(linkIn(sent[0]), otherCookie);

		expect(location).toBe("/email-change?step=confirmed&error=INVALID_USER");
		expect(sent).toHaveLength(1);
		expect(await storedUser("amina@example.com")).toBeDefined();
		expect(await storedUser("other@example.com")).toBeDefined();
	});
});

describe("createAuth cookies", () => {
	let testDb: TestDb;

	beforeEach(async () => {
		testDb = await createTestDb();
	});

	afterEach(async () => {
		await testDb.close();
	});

	it.each([
		["https://invito.example", true],
		["http://localhost:3000", false]
	])("should set a Secure session cookie only when the base URL is %s", async (url, secure) => {
		const auth = buildAuth(testDb, url);
		await signUpAndVerify(auth, "amina@example.com");

		const response = await auth.api.signInEmail({
			body: { email: "amina@example.com", password },
			asResponse: true
		});

		const sessionCookie = response.headers
			.getSetCookie()
			.find(cookie => cookie.includes("better-auth.session_token="));
		expect(sessionCookie?.startsWith("__Secure-")).toBe(secure);
		expect(/;\s*Secure/i.test(sessionCookie ?? "")).toBe(secure);
	});
});
