"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";
import { type SignInValues, signInSchema } from "@/features/auth/schemas/auth-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";
import { authClient } from "@/lib/auth-client";

import { TextField } from "./text-field";

export const afterSignInPath = "/events";

export function SignInForm() {
	const router = useRouter();
	const form = useForm({
		resolver: zodResolver(signInSchema),
		defaultValues: { email: "", password: "" }
	});

	async function onSubmit(values: SignInValues) {
		const { error } = await authClient.signIn.email({
			email: values.email,
			password: values.password
		});
		if (error) {
			const { field, message } = toAuthFormError(error);
			form.setError(field, { message });
			return;
		}
		router.push(afterSignInPath);
		router.refresh();
	}

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<TextField
					control={form.control}
					name="email"
					label="Email"
					type="email"
					autoComplete="email"
					placeholder="you@example.com"
				/>
				<TextField
					control={form.control}
					name="password"
					label="Password"
					type="password"
					autoComplete="current-password"
					placeholder="Your password"
				/>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<LoadingButton type="submit" size="lg" loading={form.formState.isSubmitting}>
					Sign in
				</LoadingButton>
			</FieldGroup>
		</form>
	);
}
