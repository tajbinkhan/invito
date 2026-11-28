import { passwordMaxLength, passwordMinLength } from "@/features/auth/schemas/auth-schemas";

export type AuthFormField = "root" | "email" | "password";

export type AuthFormError = {
	field: AuthFormField;
	message: string;
};

type AuthClientError = {
	code?: string;
	status?: number;
};

const accountExists = "An account with this email already exists. Sign in instead.";

const badResetLink: AuthFormError = {
	field: "root",
	message: "This reset link is not valid or has expired. Ask for a new one."
};

const errorsByCode: Record<string, AuthFormError> = {
	// Better Auth sends a fresh verification email on this sign-in attempt.
	EMAIL_NOT_VERIFIED: {
		field: "root",
		message: "Verify your email before you sign in. We sent you a new link."
	},
	INVALID_TOKEN: badResetLink,
	TOKEN_EXPIRED: badResetLink,
	INVALID_EMAIL_OR_PASSWORD: {
		field: "root",
		message: "That email and password don't match an account."
	},
	USER_ALREADY_EXISTS: { field: "email", message: accountExists },
	USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: { field: "email", message: accountExists },
	INVALID_EMAIL: { field: "email", message: "Enter a valid email" },
	// Our own code, from changing the account email to one another account
	// uses (create-auth.ts).
	EMAIL_TAKEN: {
		field: "email",
		message: "Another account uses this email. Choose a different one."
	},
	// Our own code, from the sign-in link request (create-auth.ts).
	NO_ACCOUNT_FOR_EMAIL: {
		field: "email",
		message: "There's no account with this email. Create an account, or check the spelling."
	},
	// Changing the password or deleting the account with the wrong current password.
	INVALID_PASSWORD: { field: "password", message: "That password isn't right" },
	// Deleting the account without the password, for a host who has one
	// (the check in create-auth.ts).
	PASSWORD_REQUIRED: { field: "password", message: "Enter your password" },
	// Deleting the account without a password from a session more than a day old.
	SESSION_EXPIRED: {
		field: "root",
		message: "You signed in more than a day ago. Sign out, sign in again, then try once more."
	},
	CREDENTIAL_ACCOUNT_NOT_FOUND: {
		field: "root",
		message: "Your account has no password yet. Reload the page to set one."
	},
	PASSWORD_TOO_SHORT: {
		field: "password",
		message: `Use at least ${passwordMinLength} characters`
	},
	PASSWORD_TOO_LONG: {
		field: "password",
		message: `Use at most ${passwordMaxLength} characters`
	}
};

// Turns a Better Auth client error into the form field it belongs to and a
// message the host can act on.
export function toAuthFormError(error: AuthClientError): AuthFormError {
	if (error.status === 429) {
		return { field: "root", message: "Too many attempts. Wait a minute and try again." };
	}
	const known = error.code ? errorsByCode[error.code] : undefined;
	return known ?? { field: "root", message: "Something went wrong. Try again." };
}
