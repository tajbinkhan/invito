import { z } from "zod";

// Better Auth's limits for email/password accounts (see createAuth).
export const passwordMinLength = 8;
export const passwordMaxLength = 128;
export const nameMaxLength = 100;

// Shared with the change email form on /account.
export const emailField = z
	.string()
	.trim()
	.min(1, "Enter your email")
	.pipe(z.email("Enter a valid email"));

export const signInSchema = z.object({
	email: emailField,
	password: z.string().min(1, "Enter your password")
});

// Shared with the change password form on /account.
export const newPasswordField = z
	.string()
	.min(passwordMinLength, `Use at least ${passwordMinLength} characters`)
	.max(passwordMaxLength, `Use at most ${passwordMaxLength} characters`);

// Shared with the profile form on /account.
export const nameField = z
	.string()
	.trim()
	.min(1, "Enter your name")
	.max(nameMaxLength, `Use at most ${nameMaxLength} characters`);

export const signUpSchema = z.object({
	name: nameField,
	email: emailField,
	password: newPasswordField
});

// Forgot password, and sending the verification email again.
export const emailOnlySchema = z.object({
	email: emailField
});

export const resetPasswordSchema = z
	.object({
		password: newPasswordField,
		confirmPassword: z.string()
	})
	.refine(values => values.password === values.confirmPassword, {
		path: ["confirmPassword"],
		message: "The passwords don't match"
	});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type EmailOnlyValues = z.infer<typeof emailOnlySchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
