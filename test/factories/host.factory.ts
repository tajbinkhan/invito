import { user } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

export type TestHost = { id: string; name: string; email: string };

/** Inserts a host (a Better Auth user row) without going through sign-up. */
export async function createHost(db: Database, overrides: Partial<TestHost> = {}): Promise<TestHost> {
	const id = overrides.id ?? crypto.randomUUID();
	const host: TestHost = {
		id,
		name: overrides.name ?? "Sample Host",
		email: overrides.email ?? `host-${id}@example.test`
	};
	await db.insert(user).values(host);
	return host;
}
