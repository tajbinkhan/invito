import { describe, expect, it } from "vitest";

import { designsInUse } from "@/features/events/utils/designs-in-use";

describe("designsInUse", () => {
	it.each([
		["no guests", [], ["red-and-gold"]],
		[
			"guests all on the event's design",
			[{ designId: null }, { designId: null }],
			["red-and-gold"]
		],
		[
			"guests with their own designs, in the order added",
			[{ designId: "jamdani" }, { designId: null }, { designId: "green-arch" }],
			["red-and-gold", "jamdani", "green-arch"]
		],
		[
			"repeated designs and the event's design picked again",
			[{ designId: "jamdani" }, { designId: "red-and-gold" }, { designId: "jamdani" }],
			["red-and-gold", "jamdani"]
		]
	] as const)(
		"should list the event's design first, then each other once, for %s",
		(_label, guests, expected) => {
			expect(designsInUse("red-and-gold", guests)).toEqual(expected);
		}
	);
});
