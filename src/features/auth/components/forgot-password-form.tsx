"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";
import { resetPasswordPath } from "@/lib/auth/auth-paths";

import { TextInputField } from "@/components/form/form-fields";
import { FieldDescription, FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { type EmailOnlyValues, emailOnlySchema } from "@/features/auth/schemas/auth-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";

export function ForgotPasswordForm() {
	const [sentTo, setSentTo] = useState<string | null>(null);
	const form = useForm({
		resolver: zodResolver(emailOnlySchema),
		defaultValues: { email: "" }
	});

	async function onSubmit(values: EmailOnlyValues) {
		const { error } = await authClient.requestPasswordReset({
			email: values.email,
			redirectTo: resetPasswordPath
		});
		if (error) {
			const { message } = toAuthFormError(error);
			form.setError("root", { message });
			return;
		}
		setSentTo(values.email);
	}

	if (sentTo) {
		return (
			<section aria-labelledby="reset-sent-heading" className="flex flex-col gap-2">
				<h2 id="reset-sent-heading" className="font-heading text-base font-medium">
					Check your email
				</h2>
				<p className="text-muted-foreground text-sm">
					If an account uses {sentTo}, we sent it a link to reset the password. The link works for
					one hour.
				</p>
			</section>
		);
	}

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="email"
					label="Email"
					type="email"
					autoComplete="email"
					placeholder="you@example.com"
				/>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<LoadingButton type="submit" size="lg" loading={form.formState.isSubmitting}>
					Send reset link
				</LoadingButton>
				<FieldDescription className="text-center">
					We will email you a link to choose a new password.
				</FieldDescription>
			</FieldGroup>
		</form>
	);
}
