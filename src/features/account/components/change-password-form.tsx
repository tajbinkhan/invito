"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";

import { SwitchField, TextInputField } from "@/components/form/form-fields";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import {
	type ChangePasswordValues,
	changePasswordSchema
} from "@/features/account/schemas/account-schemas";
import { toChangePasswordError } from "@/features/account/utils/account-errors";
import { passwordMinLength } from "@/features/auth/schemas/auth-schemas";

const emptyValues: ChangePasswordValues = {
	currentPassword: "",
	newPassword: "",
	confirmPassword: "",
	signOutOtherDevices: true
};

/** Changes the host's password. This device stays signed in. */
export function ChangePasswordForm() {
	const [savedMessage, setSavedMessage] = useState<string | null>(null);
	const form = useForm({
		resolver: zodResolver(changePasswordSchema),
		defaultValues: emptyValues
	});

	async function onSubmit(values: ChangePasswordValues) {
		setSavedMessage(null);
		const { error } = await authClient.changePassword({
			currentPassword: values.currentPassword,
			newPassword: values.newPassword,
			revokeOtherSessions: values.signOutOtherDevices
		});
		if (error) {
			const { field, message } = toChangePasswordError(error);
			form.setError(field, { message });
			return;
		}
		form.reset({ ...emptyValues, signOutOtherDevices: values.signOutOtherDevices });
		setSavedMessage(
			values.signOutOtherDevices
				? "Password changed. Your other devices are signed out."
				: "Password changed."
		);
	}

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="currentPassword"
					label="Current password"
					type="password"
					autoComplete="current-password"
					placeholder="Your current password"
				/>
				<TextInputField
					control={form.control}
					name="newPassword"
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
				<SwitchField
					control={form.control}
					name="signOutOtherDevices"
					label="Sign out of other devices"
					description="Any phone or computer signed in to this account has to sign in again with the new password."
				/>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<p role="status" className="text-success text-sm font-semibold empty:hidden">
					{savedMessage ?? ""}
				</p>
				<LoadingButton type="submit" className="self-start" loading={form.formState.isSubmitting}>
					Change password
				</LoadingButton>
			</FieldGroup>
		</form>
	);
}
