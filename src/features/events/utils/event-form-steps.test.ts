import { describe, expect, it } from "vitest";

import { eventFormStepOfPath, eventFormStepTitle } from "@/features/events/utils/event-form-steps";

describe("eventFormStepOfPath", () => {
	it.each([
		{ path: "title", step: 0 },
		{ path: "honorees", step: 0 },
		{ path: "honorees.groom.name", step: 0 },
		{ path: "venueName", step: 1 },
		{ path: "bengaliDate", step: 1 },
		{ path: "inviters", step: 2 },
		{ path: "inviters.0.name", step: 2 },
		{ path: "rsvpDeadline", step: 3 },
		{ path: "eventType", step: -1 },
		{ path: "titles", step: -1 },
		{ path: "", step: -1 }
	])("should return $step when the path is '$path'", ({ path, step }) => {
		expect(eventFormStepOfPath(path)).toBe(step);
	});
});

describe("eventFormStepTitle", () => {
	it("should name the honorees when the event type has them", () => {
		expect(eventFormStepTitle("wording", "wedding")).toBe("Wording and honorees");
	});

	it("should leave the honorees out when the event type is Other", () => {
		expect(eventFormStepTitle("wording", "other")).toBe("Wording");
	});
});
