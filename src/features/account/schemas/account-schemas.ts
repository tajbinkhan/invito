import { z } from "zod";

import { emailField, nameField, newPasswordField } from "@/features/auth/schemas/auth-schemas";

// The forms on /account. The name and new password follow the same rules as
// sign-up and password reset.

export const profileSchema = z.object({
	name: nameField
});

export const changePasswordSchema = z
	.object({
		currentPassword: z.string().min(1, "Enter your current password"),
		newPassword: newPasswordField,
		confirmPassword: z.string(),
		signOutOtherDevices: z.boolean()
	})
	.refine(values => values.newPassword === values.confirmPassword, {
		path: ["confirmPassword"],
		message: "The passwords don't match"
	})
	.refine(values => values.newPassword !== values.currentPassword, {
		path: ["newPassword"],
		message: "Choose a password that is different from your current one"
	});

/** The change email form for a host whose email is `currentEmail`. */
export function changeEmailSchema(currentEmail: string) {
	return z.object({
		newEmail: emailField.refine(
			value => value.toLowerCase() !== currentEmail.trim().toLowerCase(),
			"This is already your email"
		)
	});
}

type DeleteAccountOptions = {
	/** The host's account email, which they must type to confirm. */
	email: string;
	/** Hosts with a password must enter it. Google-only hosts have none. */
	needsPassword: boolean;
};

/** The delete account confirmation for one host. */
export function deleteAccountSchema({ email, needsPassword }: DeleteAccountOptions) {
	return z.object({
		confirmEmail: z
			.string()
			.trim()
			// abort: an empty answer gets only this message, not the mismatch too.
			.min(1, { message: "Type your email to confirm", abort: true })
			.refine(value => value.toLowerCase() === email.trim().toLowerCase(), {
				message: "This doesn't match your account email"
			}),
		password: needsPassword ? z.string().min(1, "Enter your password") : z.string()
	});
}

export type ProfileValues = z.infer<typeof profileSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
export type ChangeEmailValues = z.infer<ReturnType<typeof changeEmailSchema>>;
export type DeleteAccountValues = z.infer<ReturnType<typeof deleteAccountSchema>>;
