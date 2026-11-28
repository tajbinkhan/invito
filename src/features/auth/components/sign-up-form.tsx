"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";
import { checkEmailPath } from "@/lib/auth/auth-paths";

import { TextInputField } from "@/components/form/form-fields";
import { FieldDescription, FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import {
	type SignUpValues,
	passwordMinLength,
	signUpSchema
} from "@/features/auth/schemas/auth-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";

export function SignUpForm() {
	const router = useRouter();
	const form = useForm({
		resolver: zodResolver(signUpSchema),
		defaultValues: { name: "", email: "", password: "" }
	});

	async function onSubmit(values: SignUpValues) {
		const { error } = await authClient.signUp.email({
			name: values.name,
			email: values.email,
			password: values.password
		});
		if (error) {
			const { field, message } = toAuthFormError(error);
			form.setError(field, { message });
			return;
		}
		// No session yet: the host signs in by opening the link in the email.
		router.push(checkEmailPath);
	}

	const rootError = form.formState.errors.root;

	return (
		<form method="post" noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="name"
					label="Name"
					autoComplete="name"
					placeholder="Your full name"
				/>
				<TextInputField
					control={form.control}
					name="email"
					label="Email"
					type="email"
					autoComplete="email"
					placeholder="you@example.com"
				/>
				<TextInputField
					control={form.control}
					name="password"
					label="Password"
					type="password"
					autoComplete="new-password"
					placeholder={`At least ${passwordMinLength} characters`}
				/>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<LoadingButton type="submit" size="lg" loading={form.formState.isSubmitting}>
					Create account
				</LoadingButton>
				<FieldDescription className="text-center">
					By creating an account you agree to the{" "}
					<Link href="/terms" className="underline underline-offset-3">
						terms of service
					</Link>{" "}
					and the{" "}
					<Link href="/privacy" className="underline underline-offset-3">
						privacy policy
					</Link>
					.
				</FieldDescription>
			</FieldGroup>
		</form>
	);
}
