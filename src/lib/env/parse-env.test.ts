import { describe, expect, it } from "vitest";
import { z } from "zod";

import { parseEnv } from "@/lib/env/parse-env";
import { serverEnvSchema } from "@/lib/env/server-schema";

const exampleSchema = z.object({
	DATABASE_URL: z.url(),
	EMAIL_FROM: z.string().min(1)
});

describe("parseEnv", () => {
	it("should return only the declared variables when all are valid", () => {
		const source = {
			DATABASE_URL: "postgres://localhost:5432/invito",
			EMAIL_FROM: "hello@example.com",
			UNRELATED: "ignored"
		};

		const env = parseEnv(exampleSchema, source);

		expect(env).toEqual({
			DATABASE_URL: "postgres://localhost:5432/invito",
			EMAIL_FROM: "hello@example.com"
		});
	});

	it("should throw a message naming each missing variable when required ones are absent", () => {
		expect(() => parseEnv(exampleSchema, {})).toThrow(
			[
				"Invalid environment variables:",
				"  - DATABASE_URL is missing",
				"  - EMAIL_FROM is missing",
				"Set them in .env.local. See .env.example for the full list."
			].join("\n")
		);
	});

	it("should throw a message naming the invalid variable when a value fails its rule", () => {
		const source = { DATABASE_URL: "not a url", EMAIL_FROM: "hello@example.com" };

		expect(() => parseEnv(exampleSchema, source)).toThrow(/ {2}- DATABASE_URL: Invalid URL/);
	});

	it.each([
		["an empty string", ""],
		["only whitespace", "   "]
	])("should treat %s as missing", (_label, value) => {
		expect(() => parseEnv(exampleSchema, { DATABASE_URL: value, EMAIL_FROM: "a" })).toThrow(
			/ {2}- DATABASE_URL is missing/
		);
	});
});

describe("serverEnvSchema", () => {
	const validServerEnv = {
		DATABASE_URL: "postgresql://user:pass@localhost:5432/invito",
		BETTER_AUTH_SECRET: "a".repeat(32),
		BETTER_AUTH_URL: "http://localhost:3000",
		GOOGLE_CLIENT_ID: "client-id.apps.googleusercontent.com",
		GOOGLE_CLIENT_SECRET: "client-secret",
		RESEND_API_KEY: "re_123456789",
		EMAIL_FROM: "Invito <auth@invito.example>"
	};

	it("should accept an environment when every server variable is valid", () => {
		const result = serverEnvSchema.safeParse(validServerEnv);

		expect(result.success).toBe(true);
	});

	it("should name every auth and database variable when none are set", () => {
		expect(() => parseEnv(serverEnvSchema, {})).toThrow(
			[
				"  - DATABASE_URL is missing",
				"  - BETTER_AUTH_SECRET is missing",
				"  - BETTER_AUTH_URL is missing",
				"  - GOOGLE_CLIENT_ID is missing",
				"  - GOOGLE_CLIENT_SECRET is missing",
				"  - RESEND_API_KEY is missing",
				"  - EMAIL_FROM is missing"
			].join("\n")
		);
	});

	it.each([
		["DATABASE_URL", "not a url"],
		["BETTER_AUTH_URL", "localhost:3000"]
	])("should reject %s when it is not a URL", (name, value) => {
		const result = serverEnvSchema.safeParse({ ...validServerEnv, [name]: value });

		expect(result.success).toBe(false);
	});

	it.each([
		["reject", 31, false],
		["accept", 32, true],
		["accept", 33, true]
	])("should %s a BETTER_AUTH_SECRET of %i characters", (_verb, length, ok) => {
		const result = serverEnvSchema.safeParse({
			...validServerEnv,
			BETTER_AUTH_SECRET: "a".repeat(length)
		});

		expect(result.success).toBe(ok);
	});

	it.each([
		["reject", "123456789", false],
		["reject", "re_", false],
		["accept", "re_1", true]
	])("should %s a RESEND_API_KEY of %s", (_verb, value, ok) => {
		const result = serverEnvSchema.safeParse({ ...validServerEnv, RESEND_API_KEY: value });

		expect(result.success).toBe(ok);
	});

	it.each([
		["accept", "auth@invito.example", true],
		["accept", "Invito <auth@invito.example>", true],
		["reject", "Invito", false],
		["reject", "Invito <not-an-email>", false]
	])("should %s an EMAIL_FROM of %s", (_verb, value, ok) => {
		const result = serverEnvSchema.safeParse({ ...validServerEnv, EMAIL_FROM: value });

		expect(result.success).toBe(ok);
	});

	it.each([
		["production", "http://invito.example", false],
		["production", "http://localhost.invito.example", false],
		["production", "https://invito.example", true],
		// `next build` and `next typegen` run as production on a laptop too.
		["production", "http://localhost:3000", true],
		["production", "http://127.0.0.1:3000", true],
		["development", "http://localhost:3000", true],
		["test", "http://localhost:3000", true]
	])(
		"should check that BETTER_AUTH_URL is https when NODE_ENV is %s and the URL is %s",
		(nodeEnv, url, ok) => {
			const result = serverEnvSchema.safeParse({
				...validServerEnv,
				NODE_ENV: nodeEnv,
				BETTER_AUTH_URL: url
			});

			expect(result.success).toBe(ok);
		}
	);

	it("should send email through Resend when EMAIL_TRANSPORT is not set", () => {
		const env = parseEnv(serverEnvSchema, validServerEnv);

		expect(env.EMAIL_TRANSPORT).toBe("resend");
	});

	it.each([
		["development", "log", true],
		["test", "log", true],
		["production", "log", false],
		["production", "resend", true],
		["development", "smtp", false]
	])(
		"should check that NODE_ENV %s allows an EMAIL_TRANSPORT of %s: %s",
		(nodeEnv, transport, ok) => {
			const result = serverEnvSchema.safeParse({
				...validServerEnv,
				NODE_ENV: nodeEnv,
				EMAIL_TRANSPORT: transport
			});

			expect(result.success).toBe(ok);
		}
	);

	it("should never let production write auth emails to the log", () => {
		const source = { ...validServerEnv, NODE_ENV: "production", EMAIL_TRANSPORT: "log" };

		expect(() => parseEnv(serverEnvSchema, source)).toThrow(
			"  - EMAIL_TRANSPORT: must be resend in production"
		);
	});

	it("should name BETTER_AUTH_URL with the https rule when production uses http", () => {
		const source = {
			...validServerEnv,
			NODE_ENV: "production",
			BETTER_AUTH_URL: "http://invito.example"
		};

		expect(() => parseEnv(serverEnvSchema, source)).toThrow(
			"  - BETTER_AUTH_URL: must be an https:// URL in production"
		);
	});
});
