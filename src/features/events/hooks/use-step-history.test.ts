import { describe, expect, it } from "vitest";

import { requestedPosition } from "@/features/events/hooks/use-step-history";

describe("requestedPosition", () => {
	it("should start at the first step when there is no ?step=", () => {
		expect(requestedPosition(null, 3)).toBe(1);
	});

	it.each([
		["1", 3, 1],
		["3", 3, 3]
	])("should show entry %s when it is one of the %i kept", (param, count, expected) => {
		expect(requestedPosition(param, count)).toBe(expected);
	});

	it.each([
		["0", 3],
		["4", 3],
		["2.5", 3],
		["two", 3],
		["", 3]
	])("should name no entry when ?step=%j and %i are kept", (param, count) => {
		expect(requestedPosition(param, count)).toBeNull();
	});
});
