import { z } from "zod";

import { parseEnv } from "./parse-env";

// Browser-safe variables. Every key must start with NEXT_PUBLIC_. Document each
// new variable in .env.example and README.md.
// Relative imports only: next.config.ts loads this file to check env at startup.
export const clientEnvSchema = z.object({});

// Next.js inlines a NEXT_PUBLIC_ value only where code names it in full, so
// pass each variable by name, for example
// `NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL`.
export const clientEnv = parseEnv(clientEnvSchema, {});
