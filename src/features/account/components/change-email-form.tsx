"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";

import { TextInputField } from "@/components/form/form-fields";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import {
	type ChangeEmailValues,
	changeEmailSchema
} from "@/features/account/schemas/account-schemas";
import { toChangeEmailError } from "@/features/account/utils/account-errors";

type ChangeEmailFormProps = {
	/** The host's current email, which gets the first link. */
	email: string;
};

/**
 * Starts an email change. The current address gets a link to confirm it, and
 * opening that sends a second link to the new address. The email changes only
 * when the host opens the second one.
 */
export function ChangeEmailForm({ email }: ChangeEmailFormProps) {
	// The new address of the request that went out, for the status line.
	const [requestedEmail, setRequestedEmail] = useState<string | null>(null);
	const form = useForm({
		resolver: zodResolver(changeEmailSchema(email)),
		defaultValues: { newEmail: "" }
	});

	async function onSubmit(values: ChangeEmailValues) {
		setRequestedEmail(null);
		// No callbackURL: the server points both links at /email-change itself.
		const { error } = await authClient.changeEmail({ newEmail: values.newEmail });
		if (error) {
			const { field, message } = toChangeEmailError(error);
			form.setError(field, { message });
			return;
		}
		form.reset({ newEmail: "" });
		setRequestedEmail(values.newEmail);
	}

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<div className="flex flex-col gap-1">
					<p className="text-sm font-medium">Current email</p>
					<p className="text-sm break-all">{email}</p>
				</div>
				<TextInputField
					control={form.control}
					name="newEmail"
					label="New email"
					type="email"
					autoComplete="email"
					placeholder="you@example.com"
					description="We email your current address first to confirm, then the new one. Your email changes when you open the link in the second email."
				/>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<p role="status" className="text-success text-sm font-semibold break-words empty:hidden">
					{requestedEmail
						? `We sent a link to ${email}. Open it to confirm, and we will send a last link to ${requestedEmail}.`
						: ""}
				</p>
				<LoadingButton type="submit" className="self-start" loading={form.formState.isSubmitting}>
					Change email
				</LoadingButton>
			</FieldGroup>
		</form>
	);
}
