import { parseEnv } from "./parse-env";
import { serverEnvSchema } from "./server-schema";

// Server-only values, checked at startup. Never import this file from a Client
// Component. Add new variables to the schema in server-schema.ts.
// Relative imports only: next.config.ts loads this file to check env at startup.
export const serverEnv = parseEnv(serverEnvSchema, process.env);
