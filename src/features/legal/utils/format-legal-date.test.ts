import { describe, expect, it } from "vitest";

import { formatLegalDate } from "@/features/legal/utils/format-legal-date";

describe("formatLegalDate", () => {
	it.each([
		["2026-11-28", "28 November 2026"],
		["2026-01-01", "1 January 2026"],
		["2026-12-31", "31 December 2026"]
	])("should print %s as %s when given an ISO date", (isoDate, expected) => {
		expect(formatLegalDate(isoDate)).toBe(expected);
	});
});
