import { describe, expect, it } from "vitest";

import { toAuthFormError } from "@/features/auth/utils/auth-error";

describe("toAuthFormError", () => {
	it.each([
		["INVALID_EMAIL_OR_PASSWORD", "root", "That email and password don't match an account."],
		[
			"USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
			"email",
			"An account with this email already exists. Sign in instead."
		],
		["USER_ALREADY_EXISTS", "email", "An account with this email already exists. Sign in instead."],
		["INVALID_EMAIL", "email", "Enter a valid email"],
		[
			"NO_ACCOUNT_FOR_EMAIL",
			"email",
			"There's no account with this email. Create an account, or check the spelling."
		],
		["PASSWORD_TOO_SHORT", "password", "Use at least 8 characters"],
		["PASSWORD_TOO_LONG", "password", "Use at most 128 characters"],
		["EMAIL_NOT_VERIFIED", "root", "Verify your email before you sign in. We sent you a new link."],
		["INVALID_TOKEN", "root", "This reset link is not valid or has expired. Ask for a new one."],
		["TOKEN_EXPIRED", "root", "This reset link is not valid or has expired. Ask for a new one."],
		["INVALID_PASSWORD", "password", "That password isn't right"],
		["PASSWORD_REQUIRED", "password", "Enter your password"],
		[
			"SESSION_EXPIRED",
			"root",
			"You signed in more than a day ago. Sign out, sign in again, then try once more."
		],
		[
			"CREDENTIAL_ACCOUNT_NOT_FOUND",
			"root",
			"Your account has no password yet. Reload the page to set one."
		]
	])("should map %s to the %s field", (code, field, message) => {
		expect(toAuthFormError({ code })).toEqual({ field, message });
	});

	it.each([
		["an unknown code", { code: "SOMETHING_NEW" }],
		["no code", {}]
	])("should give a general error when the response has %s", (_label, error) => {
		expect(toAuthFormError(error)).toEqual({
			field: "root",
			message: "Something went wrong. Try again."
		});
	});

	it("should ask the host to wait when the server is rate limiting", () => {
		expect(toAuthFormError({ status: 429 })).toEqual({
			field: "root",
			message: "Too many attempts. Wait a minute and try again."
		});
	});
});
