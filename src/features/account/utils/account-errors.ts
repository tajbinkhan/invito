import { toAuthFormError } from "@/features/auth/utils/auth-error";

type AuthClientError = {
	code?: string;
	status?: number;
};

type FormError<Field extends string> = {
	field: Field | "root";
	message: string;
};

/**
 * A Better Auth error from changing the password, on the field it belongs to.
 * A wrong current password goes on the current password; a new password the
 * server refuses goes on the new one.
 */
export function toChangePasswordError(
	error: AuthClientError
): FormError<"currentPassword" | "newPassword"> {
	const { field, message } = toAuthFormError(error);
	if (error.code === "INVALID_PASSWORD") return { field: "currentPassword", message };
	if (field === "password") return { field: "newPassword", message };
	return { field: "root", message };
}

/** A Better Auth error from changing the email, on the new email field or the whole form. */
export function toChangeEmailError(error: AuthClientError): FormError<"newEmail"> {
	const { field, message } = toAuthFormError(error);
	return { field: field === "email" ? "newEmail" : "root", message };
}

/** A Better Auth error from deleting the account, on the password field or the whole form. */
export function toDeleteAccountError(error: AuthClientError): FormError<"password"> {
	const { field, message } = toAuthFormError(error);
	return { field: field === "password" ? "password" : "root", message };
}
