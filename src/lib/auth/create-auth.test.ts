// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createAuth, type Auth } from "@/lib/auth/create-auth";
import { getHostFromHeaders } from "@/lib/auth/get-host";

import { type TestDb, createTestDb } from "../../../test/db";

const baseURL = "http://localhost:3000";

function buildAuth(testDb: TestDb): Auth {
	return createAuth({
		db: testDb.db,
		baseURL,
		secret: "test-secret-that-is-at-least-32-characters",
		google: { clientId: "test-client-id", clientSecret: "test-client-secret" }
	});
}

async function signUpAndGetCookie(auth: Auth, email: string): Promise<string> {
	await auth.api.signUpEmail({ body: { name: "Host", email, password: "password123" } });
	const response = await auth.api.signInEmail({
		body: { email, password: "password123" },
		asResponse: true
	});
	const setCookie = response.headers.get("set-cookie") ?? "";
	return setCookie.split(";")[0];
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

	it("should reject a second sign-up when the email is already registered", async () => {
		await auth.api.signUpEmail({
			body: { name: "Host", email: "amina@example.com", password: "password123" }
		});

		const again = auth.api.signUpEmail({
			body: { name: "Host", email: "amina@example.com", password: "password123" }
		});

		await expect(again).rejects.toMatchObject({
			body: { code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" }
		});
	});
});
