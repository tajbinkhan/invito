import { SignedInNav, SignedOutNav } from "./account-links";
import { getCurrentHost } from "@/features/auth/utils/session";

/**
 * The header's account links for whoever is looking: the host's own, or the
 * sign-in links. Reads the session, so render it inside <Suspense>, with
 * AccountNavSkeleton as the fallback so neither version flashes first.
 */
export async function AccountNav() {
	const host = await getCurrentHost();
	return host ? <SignedInNav host={host} /> : <SignedOutNav />;
}
