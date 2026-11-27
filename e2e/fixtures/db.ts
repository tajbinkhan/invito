import { Pool } from "@neondatabase/serverless";
import { inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";

import * as schema from "../../src/lib/db/schema";

// Removes users an E2E test created. Deleting a user cascades to its sessions
// and accounts (and, later, its events). Reads DATABASE_URL, which
// playwright.config.ts loads from .env.local. Never point it at production.
export async function deleteUsersByEmail(emails: string[]): Promise<void> {
	if (emails.length === 0) {
		return;
	}
	const pool = new Pool({ connectionString: process.env.DATABASE_URL });
	try {
		const db = drizzle({ client: pool, schema });
		await db.delete(schema.user).where(inArray(schema.user.email, emails));
	} finally {
		await pool.end();
	}
}
