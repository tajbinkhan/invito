import type { ReactNode } from "react";

import { getCurrentHost } from "@/features/auth/utils/session";

type BySessionProps = {
	/** Shown to a signed-in host. */
	signedIn: ReactNode;
	/** Shown to everyone else. */
	signedOut: ReactNode;
};

/**
 * One of two versions of a piece of a public page, by whether a host is
 * signed in. Reads the session (once per request), so render it inside
 * <Suspense> with a fallback the size of both versions.
 */
export async function BySession({ signedIn, signedOut }: BySessionProps) {
	const host = await getCurrentHost();
	return host ? signedIn : signedOut;
}
