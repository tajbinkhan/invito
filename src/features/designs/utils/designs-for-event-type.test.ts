import { describe, expect, it } from "vitest";

import { eventTypes } from "@/features/card-content/types/event-type";
import { designIds } from "@/features/designs/schemas/design-id";
import { designsForEventType } from "@/features/designs/utils/designs-for-event-type";

describe("designsForEventType", () => {
	it.each([
		["holud", ["nakshi-kantha", "marigold"]],
		["engagement", ["blush-florals", "lilac-ring"]],
		["anniversary", ["champagne-laurel"]],
		["birthday", ["confetti"]]
	] as const)("should suggest the designs made for a %s", (eventType, expected) => {
		expect(designsForEventType(eventType).suggested).toEqual(expected);
	});

	it.each(eventTypes)("should keep every design available when the event is a %s", eventType => {
		const { suggested, others } = designsForEventType(eventType);

		expect([...suggested, ...others].toSorted()).toEqual([...designIds].toSorted());
	});

	it("should keep picker order inside each group", () => {
		const { others } = designsForEventType("birthday");

		expect(others).toEqual(designIds.filter(designId => designId !== "confetti"));
	});
});
