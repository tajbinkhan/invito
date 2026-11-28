// Query params on the pages the email links lead to. Better Auth adds them
// when it redirects after checking the token.
type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
	return Array.isArray(value) ? value[0] : value;
}

export type VerifyLinkResult = "verified" | "expired" | "invalid";

// `/email-verified` has no `error` when the address was verified.
export function verifyLinkResult(searchParams: SearchParams): VerifyLinkResult {
	const error = first(searchParams.error);
	if (!error) {
		return "verified";
	}
	return error === "TOKEN_EXPIRED" ? "expired" : "invalid";
}

export type ResetLinkResult = { ok: true; token: string } | { ok: false };

// `/reset-password` has `?token=` for a good link and `?error=` for a bad one.
export function resetLinkResult(searchParams: SearchParams): ResetLinkResult {
	const token = first(searchParams.token);
	if (first(searchParams.error) || !token) {
		return { ok: false };
	}
	return { ok: true, token };
}

export type SignInLinkResult = "request" | "invalid";

// `/sign-in-link` has `?error=` when a sign-in link was used, expired or forged.
// A good link never comes back here: it goes straight to the host's events.
export function signInLinkResult(searchParams: SearchParams): SignInLinkResult {
	return first(searchParams.error) ? "invalid" : "request";
}
