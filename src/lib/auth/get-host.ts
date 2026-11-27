import type { Auth } from "./create-auth";

export type Host = {
	id: string;
	name: string;
	email: string;
};

// The signed-in host for a request, or null. The session cookie is checked
// against the database, so a stale or forged cookie gives null.
export async function getHostFromHeaders(auth: Auth, headers: Headers): Promise<Host | null> {
	const session = await auth.api.getSession({ headers });
	if (!session) {
		return null;
	}
	return { id: session.user.id, name: session.user.name, email: session.user.email };
}
