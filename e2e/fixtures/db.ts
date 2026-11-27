import { createAuth } from "../../src/lib/auth/create-auth";
import * as schema from "../../src/lib/db/schema";
import { Pool } from "@neondatabase/serverless";
import { eq, inArray } from "drizzle-orm";
import { type NeonDatabase, drizzle } from "drizzle-orm/neon-serverless";

// Database helpers for E2E tests. They read DATABASE_URL, which
// playwright.config.ts loads from .env.local. Never point it at production.
async function withDb<T>(work: (db: NeonDatabase<typeof schema>) => Promise<T>): Promise<T> {
	const pool = new Pool({ connectionString: process.env.DATABASE_URL });
	try {
		return await work(drizzle({ client: pool, schema }));
	} finally {
		await pool.end();
	}
}

// Removes users an E2E test created. Deleting a user cascades to its sessions
// and accounts (and, later, its events).
export async function deleteUsersByEmail(emails: string[]): Promise<void> {
	if (emails.length === 0) {
		return;
	}
	await withDb(db => db.delete(schema.user).where(inArray(schema.user.email, emails)));
}

// Marks an address verified. Only the shared E2E host uses it, so the setup
// project can sign in without waiting for an email. The sign-up test opens the
// real verification link instead (fixtures/emails.ts).
export async function markEmailVerified(email: string): Promise<void> {
	await withDb(db =>
		db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.email, email))
	);
}

// Deletes events an E2E test created, with their guests and RSVPs.
export async function deleteEvents(eventIds: string[]): Promise<void> {
	if (eventIds.length === 0) return;
	await withDb(db => db.delete(schema.event).where(inArray(schema.event.id, eventIds)));
}

type TestHost = { name: string; email: string; password: string };

// Creates the host through Better Auth (so the password is hashed the same
// way) with a no-op email sender, then marks the address verified. Sends no
// email. Does nothing to an account that already exists.
export async function ensureVerifiedHost({ name, email, password }: TestHost): Promise<void> {
	await withDb(async db => {
		const [existing] = await db
			.select({ id: schema.user.id })
			.from(schema.user)
			.where(eq(schema.user.email, email));
		if (!existing) {
			const auth = createAuth({
				db,
				baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
				secret: process.env.BETTER_AUTH_SECRET ?? "",
				google: { clientId: "unused", clientSecret: "unused" },
				sendEmail: async () => {}
			});
			await auth.api.signUpEmail({ body: { name, email, password } });
		}
	});
	await markEmailVerified(email);
}
