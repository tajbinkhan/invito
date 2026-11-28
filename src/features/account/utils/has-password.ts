import { and, eq, isNotNull } from "drizzle-orm";

import { account } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

/**
 * Whether the host can sign in with a password. A host who signed up with
 * Google, or whose unverified password was removed when they signed in by
 * link, has no credential account, so they cannot change or confirm one.
 */
export async function hostHasPassword(db: Database, hostId: string): Promise<boolean> {
	const [row] = await db
		.select({ id: account.id })
		.from(account)
		.where(
			and(
				eq(account.userId, hostId),
				eq(account.providerId, "credential"),
				isNotNull(account.password)
			)
		)
		.limit(1);
	return row !== undefined;
}
