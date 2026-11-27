import { z } from "zod";

// Better Auth's limits for email/password accounts (see createAuth).
export const passwordMinLength = 8;
export const passwordMaxLength = 128;
export const nameMaxLength = 100;

const emailField = z
	.string()
	.trim()
	.min(1, "Enter your email")
	.pipe(z.email("Enter a valid email"));

export const signInSchema = z.object({
	email: emailField,
	password: z.string().min(1, "Enter your password")
});

export const signUpSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Enter your name")
		.max(nameMaxLength, `Use at most ${nameMaxLength} characters`),
	email: emailField,
	password: z
		.string()
		.min(passwordMinLength, `Use at least ${passwordMinLength} characters`)
		.max(passwordMaxLength, `Use at most ${passwordMaxLength} characters`)
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
