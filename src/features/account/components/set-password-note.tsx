"use client";

import { useState } from "react";

import { authClient } from "@/lib/auth-client";
import { resetPasswordPath } from "@/lib/auth/auth-paths";

import { FieldDescription, FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { toAuthFormError } from "@/features/auth/utils/auth-error";

type SetPasswordNoteProps = {
	email: string;
};

/**
 * For a host with no password, such as one who signed up with Google. They set
 * one through the reset email. The forgot password page is not used here,
 * because it sends a signed-in host to their events.
 */
export function SetPasswordNote({ email }: SetPasswordNoteProps) {
	const [pending, setPending] = useState(false);
	const [sent, setSent] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function sendLink() {
		setPending(true);
		setError(null);
		const result = await authClient.requestPasswordReset({ email, redirectTo: resetPasswordPath });
		setPending(false);
		if (result.error) {
			setError(toAuthFormError(result.error).message);
			return;
		}
		setSent(true);
	}

	return (
		<div className="flex flex-col gap-3">
			<p className="text-sm">
				Your account has no password. You sign in with Google or an emailed link. To sign in with a
				password as well, we can email you a link to set one.
			</p>
			{sent ? (
				<FieldDescription role="status">
					We sent a link to {email}. It works for one hour. Setting the password signs you out
					everywhere, so sign in again afterwards.
				</FieldDescription>
			) : (
				<LoadingButton
					type="button"
					variant="outline"
					className="self-start"
					loading={pending}
					onClick={sendLink}
				>
					Email me a link to set a password
				</LoadingButton>
			)}
			<FieldError errors={error ? [{ message: error }] : undefined} />
		</div>
	);
}
