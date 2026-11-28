"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";

import { TextInputField } from "@/components/form/form-fields";
import { buttonVariants } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import {
	type ResetPasswordValues,
	passwordMinLength,
	resetPasswordSchema
} from "@/features/auth/schemas/auth-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";

type ResetPasswordFormProps = {
	// From the ?token= that Better Auth adds when the host opens the email link.
	token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
	const [done, setDone] = useState(false);
	const form = useForm({
		resolver: zodResolver(resetPasswordSchema),
		defaultValues: { password: "", confirmPassword: "" }
	});

	async function onSubmit(values: ResetPasswordValues) {
		const { error } = await authClient.resetPassword({
			token,
			newPassword: values.password
		});
		if (error) {
			const { message } = toAuthFormError(error);
			form.setError("root", { message });
			return;
		}
		setDone(true);
	}

	if (done) {
		return (
			<section aria-labelledby="reset-done-heading" className="flex flex-col gap-4">
				<div className="flex flex-col gap-2">
					<h2 id="reset-done-heading" className="font-heading text-base font-medium">
						Your password is changed
					</h2>
					<p className="text-muted-foreground text-sm">
						Sign in with your new password. Other devices have been signed out.
					</p>
				</div>
				<Link href="/sign-in" className={buttonVariants({ size: "lg" })}>
					Sign in
				</Link>
			</section>
		);
	}

	const rootError = form.formState.errors.root;

	return (
		<form method="post" noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="password"
					label="New password"
					type="password"
					autoComplete="new-password"
					placeholder={`At least ${passwordMinLength} characters`}
				/>
				<TextInputField
					control={form.control}
					name="confirmPassword"
					label="Confirm new password"
					type="password"
					autoComplete="new-password"
					placeholder="Type it again"
				/>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<LoadingButton type="submit" size="lg" loading={form.formState.isSubmitting}>
					Set new password
				</LoadingButton>
			</FieldGroup>
		</form>
	);
}
