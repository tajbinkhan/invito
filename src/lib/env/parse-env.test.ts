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
		GOOGLE_CLIENT_SECRET: "client-secret"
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
				"  - GOOGLE_CLIENT_SECRET is missing"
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
});
