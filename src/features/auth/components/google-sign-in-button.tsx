"use client";

import { useState } from "react";

import { authClient } from "@/lib/auth-client";
import { afterSignInPath } from "@/lib/auth/auth-paths";

import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

type GoogleSignInButtonProps = {
	label: string;
};

// Sends the browser to Google. A new Google user gets an account on the way back.
export function GoogleSignInButton({ label }: GoogleSignInButtonProps) {
	const [pending, setPending] = useState(false);
	const [failed, setFailed] = useState(false);

	async function signIn() {
		setPending(true);
		setFailed(false);
		const { error } = await authClient.signIn.social({
			provider: "google",
			callbackURL: afterSignInPath,
			errorCallbackURL: "/sign-in"
		});
		if (error) {
			setPending(false);
			setFailed(true);
		}
		// On success the browser is already leaving for Google, so stay pending.
	}

	return (
		<div className="flex flex-col gap-2">
			<LoadingButton type="button" variant="outline" size="lg" loading={pending} onClick={signIn}>
				{label}
			</LoadingButton>
			{failed ? (
				<FieldError>Google sign-in is not available right now. Try again.</FieldError>
			) : null}
		</div>
	);
}
