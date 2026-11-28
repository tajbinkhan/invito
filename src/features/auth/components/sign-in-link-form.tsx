"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";
import { afterSignInPath, signInLinkExpiresInMinutes, signInLinkPath } from "@/lib/auth/auth-paths";

import { TextInputField } from "@/components/form/form-fields";
import { FieldDescription, FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { type EmailOnlyValues, emailOnlySchema } from "@/features/auth/schemas/auth-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";

export function SignInLinkForm() {
	const [sentTo, setSentTo] = useState<string | null>(null);
	const form = useForm({
		resolver: zodResolver(emailOnlySchema),
		defaultValues: { email: "" }
	});

	async function onSubmit(values: EmailOnlyValues) {
		// The server points the link at these pages whatever we send.
		const { error } = await authClient.signIn.magicLink({
			email: values.email,
			callbackURL: afterSignInPath,
			errorCallbackURL: signInLinkPath
		});
		if (error) {
			const { field, message } = toAuthFormError(error);
			// Only the email and root errors make sense on this form.
			const target = field === "email" ? "email" : "root";
			form.setError(target, { type: error.code ?? "server", message });
			return;
		}
		setSentTo(values.email);
	}

	if (sentTo) {
		return (
			<section aria-labelledby="sign-in-link-sent-heading" className="flex flex-col gap-2">
				<h2 id="sign-in-link-sent-heading" className="font-heading text-base font-medium">
					Check your email
				</h2>
				<p className="text-muted-foreground text-sm">
					If an account uses {sentTo}, we sent it a link to sign in. The link works once, for{" "}
					{signInLinkExpiresInMinutes} minutes.
				</p>
			</section>
		);
	}

	const rootError = form.formState.errors.root;
	const noAccount = form.formState.errors.email?.type === "NO_ACCOUNT_FOR_EMAIL";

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
					Send sign-in link
				</LoadingButton>
				<FieldDescription className="text-center">
					{noAccount ? (
						<>
							New to Invito?{" "}
							<Link
								href="/sign-up"
								className="text-primary font-semibold underline underline-offset-3"
							>
								Create an account
							</Link>
						</>
					) : (
						"New to Invito? Create an account first, then you can sign in by link."
					)}
				</FieldDescription>
			</FieldGroup>
		</form>
	);
}
