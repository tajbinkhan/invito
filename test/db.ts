import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import path from "node:path";

import * as schema from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

export type TestDb = {
	db: Database;
	close: () => Promise<void>;
};

// A fresh in-memory Postgres with every migration in `drizzle/` applied. Each
// call is isolated: nothing is shared between tests. Use it in a file that
// starts with `// @vitest-environment node`.
export async function createTestDb(): Promise<TestDb> {
	const client = new PGlite();
	const db = drizzle({ client, schema });
	await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
	return { db, close: () => client.close() };
}
