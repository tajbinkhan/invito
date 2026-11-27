import { describe, expect, it } from "vitest";

import { isLockConflict } from "@/features/invitations/utils/lock-conflict";

// PGlite has one connection, so a test can't make two transactions wait on
// each other. The mapping is tested here with errors shaped like the drivers'.
function pgError(code: string): Error {
	return Object.assign(new Error("database error"), { code });
}

describe("isLockConflict", () => {
	it.each([
		{ code: "55P03", case: "lock timeout" },
		{ code: "40P01", case: "deadlock" },
		{ code: "40001", case: "serialization failure" }
	])("should be true for a $case ($code)", ({ code }) => {
		expect(isLockConflict(pgError(code))).toBe(true);
	});

	it("should be true when Drizzle wraps the driver's error as its cause", () => {
		const wrapped = new Error("Failed query: select ...", { cause: pgError("55P03") });

		expect(isLockConflict(wrapped)).toBe(true);
	});

	it.each([
		{ error: pgError("23503"), case: "a foreign key violation" },
		{ error: pgError("23514"), case: "a check violation" },
		{ error: new Error("network down"), case: "an error with no code" },
		{ error: "55P03", case: "a string" },
		{ error: null, case: "null" }
	])("should be false for $case", ({ error }) => {
		expect(isLockConflict(error)).toBe(false);
	});
});
