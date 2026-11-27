import { defineConfig } from "drizzle-kit";

// drizzle-kit does not read .env files, so load .env.local when it exists.
// Without it (CI), DATABASE_URL comes from the real environment.
try {
	process.loadEnvFile(".env.local");
} catch {
	// No .env.local: use the environment as it is.
}

export default defineConfig({
	dialect: "postgresql",
	schema: "./src/lib/db/schema/index.ts",
	out: "./drizzle",
	dbCredentials: { url: process.env.DATABASE_URL ?? "" },
	strict: true,
	verbose: true
});
