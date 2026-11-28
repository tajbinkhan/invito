import { type NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { afterSignInPath } from "@/lib/auth/auth-paths";
import { getHostFromHeaders } from "@/lib/auth/get-host";

// Pages only a signed-out visitor needs. A signed-in host who opens one goes
// to their events with a 307, before any of the page is sent.
//
// The session is checked against the database, not just the cookie's
// presence: an expired cookie must not send /sign-in to /events, which would
// send it straight back to /sign-in. The email-link landing pages
// (/email-verified, /reset-password) are left out, since a signed-in host may
// still follow one of those links.
export async function proxy(request: NextRequest) {
	const host = await getHostFromHeaders(auth, request.headers);
	if (host) return NextResponse.redirect(new URL(afterSignInPath, request.url));
	return NextResponse.next();
}

export const config = {
	matcher: ["/sign-in", "/sign-up", "/forgot-password", "/check-email", "/sign-in-link"]
};
