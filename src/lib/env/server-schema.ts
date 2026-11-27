import { z } from "zod";

// Server-only variables. Never give these the NEXT_PUBLIC_ prefix. Document
// each new variable in .env.example and README.md.
// Kept apart from server.ts so tests can check the schema without parsing
// process.env. Relative imports only: next.config.ts loads this file.
export const serverEnvSchema = z.object({
	DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: "must be a postgresql:// URL" }),
	BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 characters"),
	BETTER_AUTH_URL: z.url({ protocol: /^https?$/, error: "must be an http:// or https:// URL" }),
	GOOGLE_CLIENT_ID: z.string(),
	GOOGLE_CLIENT_SECRET: z.string()
});

export type ServerEnv = z.output<typeof serverEnvSchema>;
