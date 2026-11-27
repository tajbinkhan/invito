// Postgres errors that mean "another transaction held the row; try again":
// lock_timeout ran out, a deadlock was broken, or a serialization failure.
const lockConflictCodes = new Set(["55P03", "40P01", "40001"]);

function sqlState(error: unknown): string | null {
	if (typeof error !== "object" || error === null) return null;
	const code = (error as { code?: unknown }).code;
	return typeof code === "string" ? code : null;
}

/**
 * True when the error, or the driver error Drizzle wraps as its cause, is a
 * lock conflict that a retry can get past.
 */
export function isLockConflict(error: unknown): boolean {
	let current: unknown = error;
	for (let depth = 0; depth < 3 && current; depth += 1) {
		const code = sqlState(current);
		if (code && lockConflictCodes.has(code)) return true;
		current = current instanceof Error ? current.cause : null;
	}
	return false;
}
