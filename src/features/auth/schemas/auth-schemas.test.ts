import { describe, expect, it } from "vitest";

import {
	emailOnlySchema,
	resetPasswordSchema,
	signInSchema,
	signUpSchema
} from "@/features/auth/schemas/auth-schemas";

function firstMessage(result: { success: boolean; error?: { issues: { message: string }[] } }) {
	return result.error?.issues[0]?.message;
}

describe("signInSchema", () => {
	it("should accept an email and password when both are filled in", () => {
		const result = signInSchema.safeParse({ email: "amina@example.com", password: "x" });

		expect(result.success).toBe(true);
	});

	it("should trim spaces around the email when it is valid", () => {
		const result = signInSchema.safeParse({ email: "  amina@example.com ", password: "x" });

		expect(result.data?.email).toBe("amina@example.com");
	});

	it.each([
		["empty", "", "Enter your email"],
		["not an email", "amina", "Enter a valid email"]
	])("should reject an email that is %s", (_label, email, message) => {
		const result = signInSchema.safeParse({ email, password: "x" });

		expect(firstMessage(result)).toBe(message);
	});

	it("should reject an empty password", () => {
		const result = signInSchema.safeParse({ email: "amina@example.com", password: "" });

		expect(firstMessage(result)).toBe("Enter your password");
	});
});

describe("signUpSchema", () => {
	const valid = { name: "Amina Rahman", email: "amina@example.com", password: "password" };

	it("should accept a name, email and password when all are valid", () => {
		const result = signUpSchema.safeParse(valid);

		expect(result.success).toBe(true);
	});

	it.each([
		["empty", ""],
		["only spaces", "   "]
	])("should reject a name that is %s", (_label, name) => {
		const result = signUpSchema.safeParse({ ...valid, name });

		expect(firstMessage(result)).toBe("Enter your name");
	});

	it.each([
		["accept", 100, true],
		["reject", 101, false]
	])("should %s a name of %i characters", (_verb, length, ok) => {
		const result = signUpSchema.safeParse({ ...valid, name: "a".repeat(length) });

		expect(result.success).toBe(ok);
	});

	it("should reject an email that is not an email", () => {
		const result = signUpSchema.safeParse({ ...valid, email: "amina@" });

		expect(firstMessage(result)).toBe("Enter a valid email");
	});

	it.each([
		["reject", 7, false],
		["accept", 8, true],
		["accept", 128, true],
		["reject", 129, false]
	])("should %s a password of %i characters", (_verb, length, ok) => {
		const result = signUpSchema.safeParse({ ...valid, password: "p".repeat(length) });

		expect(result.success).toBe(ok);
	});

	it("should explain the minimum when the password is too short", () => {
		const result = signUpSchema.safeParse({ ...valid, password: "short" });

		expect(firstMessage(result)).toBe("Use at least 8 characters");
	});
});

describe("emailOnlySchema", () => {
	it("should accept and trim an email when it is valid", () => {
		const result = emailOnlySchema.safeParse({ email: " amina@example.com " });

		expect(result.data).toEqual({ email: "amina@example.com" });
	});

	it.each([
		["empty", "", "Enter your email"],
		["not an email", "amina", "Enter a valid email"]
	])("should reject an email that is %s", (_label, email, message) => {
		expect(firstMessage(emailOnlySchema.safeParse({ email }))).toBe(message);
	});
});

describe("resetPasswordSchema", () => {
	it("should accept a new password when the confirmation matches", () => {
		const result = resetPasswordSchema.safeParse({
			password: "password",
			confirmPassword: "password"
		});

		expect(result.success).toBe(true);
	});

	it.each([
		["reject", 7, "Use at least 8 characters"],
		["accept", 8, undefined],
		["accept", 128, undefined],
		["reject", 129, "Use at most 128 characters"]
	])("should %s a new password of %i characters", (_verb, length, message) => {
		const password = "a".repeat(length);

		const result = resetPasswordSchema.safeParse({ password, confirmPassword: password });

		expect(firstMessage(result)).toBe(message);
	});

	it("should put the error on the confirmation when the two passwords differ", () => {
		const result = resetPasswordSchema.safeParse({
			password: "password",
			confirmPassword: "passw0rd"
		});

		expect(result.error?.issues).toEqual([
			expect.objectContaining({ path: ["confirmPassword"], message: "The passwords don't match" })
		]);
	});
});
