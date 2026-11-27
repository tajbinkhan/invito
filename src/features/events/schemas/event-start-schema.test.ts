import { describe, expect, it } from "vitest";

import { eventStartSchema } from "@/features/events/schemas/event-start-schema";

describe("eventStartSchema", () => {
	it("should accept an event type and an event language", () => {
		expect(eventStartSchema.safeParse({ eventType: "holud", language: "en" }).success).toBe(true);
	});

	it.each([
		{ input: { language: "bn" }, path: "eventType", message: "Pick an event type" },
		{ input: { eventType: "party", language: "bn" }, path: "eventType", message: "Pick an event type" },
		{ input: { eventType: "holud" }, path: "language", message: "Pick a language" },
		{ input: { eventType: "holud", language: "fr" }, path: "language", message: "Pick a language" }
	])("should reject $input", ({ input, path, message }) => {
		const result = eventStartSchema.safeParse(input);

		expect(result.success).toBe(false);
		expect(result.error?.issues[0]).toMatchObject({ path: [path], message });
	});
});
