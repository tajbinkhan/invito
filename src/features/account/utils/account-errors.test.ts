import { describe, expect, it } from "vitest";

import {
	toChangeEmailError,
	toChangePasswordError,
	toDeleteAccountError
} from "@/features/account/utils/account-errors";

describe("toChangePasswordError", () => {
	it.each([
		["INVALID_PASSWORD", "currentPassword", "That password isn't right"],
		["PASSWORD_TOO_SHORT", "newPassword", "Use at least 8 characters"],
		["PASSWORD_TOO_LONG", "newPassword", "Use at most 128 characters"],
		[
			"CREDENTIAL_ACCOUNT_NOT_FOUND",
			"root",
			"Your account has no password yet. Reload the page to set one."
		],
		["SOMETHING_NEW", "root", "Something went wrong. Try again."]
	])("should put %s on the %s field", (code, field, message) => {
		expect(toChangePasswordError({ code })).toEqual({ field, message });
	});
});

describe("toChangeEmailError", () => {
	it.each([
		["EMAIL_TAKEN", "newEmail", "Another account uses this email. Choose a different one."],
		["INVALID_EMAIL", "newEmail", "Enter a valid email"],
		["SOMETHING_NEW", "root", "Something went wrong. Try again."]
	])("should put %s on the %s field", (code, field, message) => {
		expect(toChangeEmailError({ code })).toEqual({ field, message });
	});
});

describe("toDeleteAccountError", () => {
	it.each([
		["INVALID_PASSWORD", "password", "That password isn't right"],
		[
			"SESSION_EXPIRED",
			"root",
			"You signed in more than a day ago. Sign out, sign in again, then try once more."
		],
		["INVALID_EMAIL", "root", "Enter a valid email"],
		["SOMETHING_NEW", "root", "Something went wrong. Try again."]
	])("should put %s on the %s field", (code, field, message) => {
		expect(toDeleteAccountError({ code })).toEqual({ field, message });
	});

	it("should ask the host to wait when the server is rate limiting", () => {
		expect(toDeleteAccountError({ status: 429 })).toEqual({
			field: "root",
			message: "Too many attempts. Wait a minute and try again."
		});
	});
});
