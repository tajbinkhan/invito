"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";

import { TextInputField } from "@/components/form/form-fields";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import {
	type DeleteAccountValues,
	deleteAccountSchema
} from "@/features/account/schemas/account-schemas";
import { toDeleteAccountError } from "@/features/account/utils/account-errors";

type DeleteAccountDialogProps = {
	email: string;
	/** A host with a password confirms with it. A Google-only host has none. */
	hasPassword: boolean;
};

/**
 * Asks the host to type their email (and password, if they have one), then
 * deletes the account and everything in it and goes to the home page.
 */
export function DeleteAccountDialog({ email, hasPassword }: DeleteAccountDialogProps) {
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const form = useForm({
		resolver: zodResolver(deleteAccountSchema({ email, needsPassword: hasPassword })),
		defaultValues: { confirmEmail: "", password: "" }
	});
	const { isSubmitting, isSubmitSuccessful } = form.formState;
	// Stays busy after a successful delete, while the browser leaves the page.
	const pending = isSubmitting || isSubmitSuccessful;

	async function onSubmit(values: DeleteAccountValues) {
		const { error } = await authClient.deleteUser(hasPassword ? { password: values.password } : {});
		if (error) {
			const { field, message } = toDeleteAccountError(error);
			form.setError(field, { message });
			return;
		}
		router.push("/");
		router.refresh();
	}

	const rootError = form.formState.errors.root;

	return (
		<AlertDialog
			open={open}
			onOpenChange={next => {
				if (pending) return;
				setOpen(next);
				if (!next) form.reset();
			}}
		>
			<AlertDialogTrigger render={<Button variant="destructive" className="self-start" />}>
				Delete account
			</AlertDialogTrigger>
			<AlertDialogContent>
				<form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
					<AlertDialogHeader>
						<AlertDialogTitle>Delete your account?</AlertDialogTitle>
						<AlertDialogDescription>
							Your account, every event, every guest list and every RSVP are removed for good. Every
							invitation link you sent stops working. This cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<FieldGroup>
						<TextInputField
							control={form.control}
							name="confirmEmail"
							label="Your email"
							type="email"
							autoComplete="off"
							placeholder="you@example.com"
							description={`Type ${email} to confirm.`}
						/>
						{hasPassword ? (
							<TextInputField
								control={form.control}
								name="password"
								label="Password"
								type="password"
								autoComplete="current-password"
								placeholder="Your password"
							/>
						) : null}
						{rootError ? <FieldError errors={[rootError]} /> : null}
					</FieldGroup>
					<AlertDialogFooter>
						<AlertDialogCancel type="button" disabled={pending}>
							Keep account
						</AlertDialogCancel>
						<LoadingButton type="submit" variant="destructive" loading={pending}>
							Delete account
						</LoadingButton>
					</AlertDialogFooter>
				</form>
			</AlertDialogContent>
		</AlertDialog>
	);
}
