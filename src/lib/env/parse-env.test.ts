import { describe, expect, it } from "vitest";
import { z } from "zod";

import { parseEnv } from "@/lib/env/parse-env";
import { serverEnvSchema } from "@/lib/env/server";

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
	it("should accept an environment with no variables set when none are required yet", () => {
		expect(() => parseEnv(serverEnvSchema, {})).not.toThrow();
	});
});
