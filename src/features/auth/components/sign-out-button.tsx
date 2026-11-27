"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { LoadingButton } from "@/components/ui/loading-button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	async function signOut() {
		setPending(true);
		await authClient.signOut();
		router.push("/");
		router.refresh();
	}

	return (
		<LoadingButton type="button" variant="ghost" loading={pending} onClick={signOut}>
			Sign out
		</LoadingButton>
	);
}
