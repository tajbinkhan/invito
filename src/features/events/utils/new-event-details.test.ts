import { describe, expect, it } from "vitest";

import { newEventDetails } from "@/features/events/utils/new-event-details";

describe("newEventDetails", () => {
	it("should pre-fill the title, greeting and Bismillah block when the event is a Bengali walima", () => {
		const details = newEventDetails("walima", "bn");

		expect(details).toMatchObject({
			eventType: "walima",
			language: "bn",
			title: "ওয়ালিমার দাওয়াত",
			bismillah: true,
			timeZone: "Asia/Dhaka"
		});
		expect(details.greeting).toContain("ওয়ালিমা");
	});

	it("should start with the Bismillah block off when the event is an English birthday", () => {
		expect(newEventDetails("birthday", "en")).toMatchObject({
			title: "Birthday Celebration",
			bismillah: false
		});
	});

	it.each([
		{
			eventType: "holud",
			honorees: { type: "holud", groom: { name: "", parents: "" }, bride: { name: "", parents: "" } }
		},
		{ eventType: "anniversary", honorees: { type: "anniversary", partnerOne: "", partnerTwo: "" } },
		{ eventType: "birthday", honorees: { type: "birthday", name: "" } },
		{ eventType: "other", honorees: { type: "other" } }
	] as const)("should start empty $eventType honorees", ({ eventType, honorees }) => {
		expect(newEventDetails(eventType, "bn").honorees).toEqual(honorees);
	});

	it("should start with one empty inviter", () => {
		expect(newEventDetails("wedding", "bn").inviters).toEqual([{ name: "", relation: "", phone: "" }]);
	});
});
