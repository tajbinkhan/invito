import type { AnyHandler } from "msw";

// Default network handlers shared by every test. Override one inside a single
// test with `server.use()`.
export const handlers: AnyHandler[] = [];
