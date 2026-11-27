import { z } from "zod";

import { parseEnv } from "./parse-env";

// Server-only variables. Never give these the NEXT_PUBLIC_ prefix, and never
// import this file from a Client Component. Document each new variable in
// .env.example and README.md.
// Relative imports only: next.config.ts loads this file to check env at startup.
export const serverEnvSchema = z.object({});

export const serverEnv = parseEnv(serverEnvSchema, process.env);
