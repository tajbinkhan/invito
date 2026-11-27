import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { type Host, getHostFromHeaders } from "@/lib/auth/get-host";

export const signInPath = "/sign-in";

// The signed-in host for this request, or null. Read once per request.
// It reads request headers, so call it inside a <Suspense> boundary.
export const getCurrentHost = cache(async (): Promise<Host | null> => {
	return getHostFromHeaders(auth, await headers());
});

// The signed-in host, or a redirect to sign-in. Call it at the top of every
// protected page, Server Action and route handler. The host id must come from
// here, never from the client.
export async function requireHost(): Promise<Host> {
	const host = await getCurrentHost();
	if (!host) {
		redirect(signInPath);
	}
	return host;
}
