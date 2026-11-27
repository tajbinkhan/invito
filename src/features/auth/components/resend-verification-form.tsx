"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";

import { FieldDescription, FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { TextField } from "./text-field";
import { type EmailOnlyValues, emailOnlySchema } from "@/features/auth/schemas/auth-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";

// Sends the verification email again. The server points its link at the
// email-verified page whatever this request asks for.
export function ResendVerificationForm() {
	const [sentTo, setSentTo] = useState<string | null>(null);
	const form = useForm({
		resolver: zodResolver(emailOnlySchema),
		defaultValues: { email: "" }
	});

	async function onSubmit(values: EmailOnlyValues) {
		setSentTo(null);
		const { error } = await authClient.sendVerificationEmail({ email: values.email });
		// Only rate limiting is shown. Any other error would tell a visitor
		// whether this email has an account, so it gets the same status as success.
		if (error?.status === 429) {
			const { message } = toAuthFormError(error);
			form.setError("root", { message });
			return;
		}
		setSentTo(values.email);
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
				{rootError ? <FieldError errors={[rootError]} /> : null}
				{sentTo ? (
					<FieldDescription role="status">
						If {sentTo} needs verifying, we&apos;ve sent a link.
					</FieldDescription>
				) : null}
				<LoadingButton type="submit" variant="outline" loading={form.formState.isSubmitting}>
					Send a new link
				</LoadingButton>
			</FieldGroup>
		</form>
	);
}
