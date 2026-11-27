import { z } from "zod";

/**
 * An event or guest id. The invitation module checks ids with this before it
 * queries, so a malformed id counts as missing instead of a database error.
 */
export const idSchema = z.uuid();
