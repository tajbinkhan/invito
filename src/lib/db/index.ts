import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";

import { serverEnv } from "@/lib/env/server";

import * as schema from "./schema";
import type { Database } from "./types";

// The app's one database connection (Neon over WebSocket, so transactions
// work). Server only. Tests never import this file: they build a PGlite
// database with `createTestDb()` from `test/db.ts` and pass it in.

const globalForDb = globalThis as typeof globalThis & { invitoPool?: Pool };

// Reuse the pool across dev hot reloads instead of opening a new one each time.
const pool = globalForDb.invitoPool ?? new Pool({ connectionString: serverEnv.DATABASE_URL });
if (process.env.NODE_ENV !== "production") {
	globalForDb.invitoPool = pool;
}

export const db: Database = drizzle({ client: pool, schema });
