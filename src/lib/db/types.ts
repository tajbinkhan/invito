import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

import type * as schema from "./schema";

// One type for every driver: Neon in the app, PGlite in tests. Modules that
// touch the database take a `Database` argument instead of importing `db`.
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
