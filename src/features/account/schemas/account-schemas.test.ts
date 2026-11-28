import { describe, expect, it } from "vitest";

import {
	changeEmailSchema,
	changePasswordSchema,
	deleteAccountSchema,
	profileSchema
} from "@/features/account/schemas/account-schemas";

function messages(result: { success: boolean; error?: { issues: { message: string }[] } }) {
	return result.error?.issues.map(issue => issue.message) ?? [];
}

describe("profileSchema", () => {
	it("should accept and trim a name when it is valid", () => {
		const result = profileSchema.safeParse({ name: "  Amina Rahman " });

		expect(result.data).toEqual({ name: "Amina Rahman" });
	});

	it.each([
		["empty", "", "Enter your name"],
		["only spaces", "   ", "Enter your name"]
	])("should reject a name that is %s", (_label, name, message) => {
		expect(messages(profileSchema.safeParse({ name }))).toEqual([message]);
	});

	it.each([
		["accept", 99, true],
		["accept", 100, true],
		["reject", 101, false]
	])("should %s a name of %i characters", (_verb, length, ok) => {
		expect(profileSchema.safeParse({ name: "a".repeat(length) }).success).toBe(ok);
	});
});

describe("changeEmailSchema", () => {
	const schema = changeEmailSchema("amina@example.com");

	it("should accept and trim a new email when it is valid and different", () => {
		const result = schema.safeParse({ newEmail: "  amina.new@example.com " });

		expect(result.data).toEqual({ newEmail: "amina.new@example.com" });
	});

	it.each([
		["empty", "", "Enter your email"],
		["not an email", "amina", "Enter a valid email"],
		["the current email", "amina@example.com", "This is already your email"],
		["the current email in another case", " Amina@Example.COM ", "This is already your email"]
	])("should reject a new email that is %s", (_label, newEmail, message) => {
		expect(messages(schema.safeParse({ newEmail }))).toEqual([message]);
	});
});

describe("changePasswordSchema", () => {
	const valid = {
		currentPassword: "old-password",
		newPassword: "a-new-password",
		confirmPassword: "a-new-password",
		signOutOtherDevices: true
	};

	it("should accept a change when every field is valid", () => {
		expect(changePasswordSchema.safeParse(valid).success).toBe(true);
	});

	it("should reject an empty current password", () => {
		const result = changePasswordSchema.safeParse({ ...valid, currentPassword: "" });

		expect(messages(result)).toEqual(["Enter your current password"]);
	});

	it.each([
		["reject", 7, ["Use at least 8 characters"]],
		["accept", 8, []],
		["accept", 128, []],
		["reject", 129, ["Use at most 128 characters"]]
	])("should %s a new password of %i characters", (_verb, length, expected) => {
		const newPassword = "p".repeat(length);

		const result = changePasswordSchema.safeParse({
			...valid,
			newPassword,
			confirmPassword: newPassword
		});

		expect(messages(result)).toEqual(expected);
	});

	it("should put the error on the confirmation when the new passwords differ", () => {
		const result = changePasswordSchema.safeParse({ ...valid, confirmPassword: "a-new-passw0rd" });

		expect(result.error?.issues).toEqual([
			expect.objectContaining({ path: ["confirmPassword"], message: "The passwords don't match" })
		]);
	});

	it("should put the error on the new password when it is the same as the current one", () => {
		const result = changePasswordSchema.safeParse({
			...valid,
			newPassword: "old-password",
			confirmPassword: "old-password"
		});

		expect(result.error?.issues).toEqual([
			expect.objectContaining({
				path: ["newPassword"],
				message: "Choose a password that is different from your current one"
			})
		]);
	});

	it("should reject a missing sign-out choice", () => {
		const { signOutOtherDevices: _omitted, ...rest } = valid;

		expect(changePasswordSchema.safeParse(rest).success).toBe(false);
	});
});

describe("deleteAccountSchema", () => {
	const email = "amina@example.com";

	it("should accept the account email and password when the host has a password", () => {
		const schema = deleteAccountSchema({ email, needsPassword: true });

		const result = schema.safeParse({ confirmEmail: email, password: "password123" });

		expect(result.success).toBe(true);
	});

	it.each([
		["with other capitals and spaces", "  Amina@Example.com ", true],
		["empty", "", false],
		["another address", "someone@example.com", false],
		["the address without its domain", "amina", false]
	])("should decide on a typed email that is %s", (_label, confirmEmail, ok) => {
		const schema = deleteAccountSchema({ email, needsPassword: false });

		expect(schema.safeParse({ confirmEmail, password: "" }).success).toBe(ok);
	});

	it.each([
		["empty", "", "Type your email to confirm"],
		["another address", "someone@example.com", "This doesn't match your account email"]
	])("should explain why a typed email that is %s is rejected", (_label, confirmEmail, message) => {
		const schema = deleteAccountSchema({ email, needsPassword: false });

		expect(messages(schema.safeParse({ confirmEmail, password: "" }))).toEqual([message]);
	});

	it.each([
		["require", true, ["Enter your password"]],
		["not require", false, []]
	])("should %s a password when needsPassword is %s", (_verb, needsPassword, expected) => {
		const schema = deleteAccountSchema({ email, needsPassword });

		expect(messages(schema.safeParse({ confirmEmail: email, password: "" }))).toEqual(expected);
	});
});
