import { describe, expect, it } from "vitest";

import { eventLanguages } from "@/features/card-content/types/event-language";
import { eventTypes } from "@/features/card-content/types/event-type";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { eventDetailsSchema } from "@/features/invitations/schemas/event-schemas";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

const everyCombination = eventTypes.flatMap(eventType =>
	eventLanguages.map(language => ({ eventType, language }))
);

const bengaliLetters = /[ঀ-৿]/;

describe("sampleEventDetails", () => {
	it.each(everyCombination)(
		"should give valid details for a $language $eventType event",
		({ eventType, language }) => {
			const details = sampleEventDetails(eventType, language);

			const parsed = eventDetailsSchema.safeParse(details);

			expect(parsed.success).toBe(true);
			expect(details).toMatchObject({ eventType, language, honorees: { type: eventType } });
		}
	);

	it("should fill a Bengali walima card with Bengali text, the Bengali date and the Bismillah block", () => {
		const content = buildCardContent(sampleEventDetails("walima", "bn"));

		expect(content.title).toBe("ওয়ালিমার দাওয়াত");
		expect(content.bengaliDate).toBe("২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ");
		expect(content.bismillah?.verse).not.toBeNull();
		expect(content.honorees).toMatchObject({ kind: "couple" });
		expect(content.venueName).toMatch(bengaliLetters);
		expect(content.inviters[0].name).toMatch(bengaliLetters);
		expect(content.note).not.toBe("");
	});

	it("should fill an English birthday card with English text and no Bismillah block", () => {
		const content = buildCardContent(sampleEventDetails("birthday", "en"));

		expect(content.title).toBe("Birthday Celebration");
		expect(content.bismillah).toBeNull();
		expect(content.honorees).toMatchObject({ kind: "person", milestone: "5th birthday" });
		expect(content.venueName).not.toMatch(bengaliLetters);
		expect(content.inviters[0]).toMatchObject({ name: "Karim Ahmed", relation: "Father" });
	});

	it.each([
		{ eventType: "birthday", language: "bn", relation: "পিতা" },
		{ eventType: "anniversary", language: "en", relation: "Son" },
		{ eventType: "other", language: "en", relation: "" },
		{ eventType: "holud", language: "en", relation: "Father of the groom" }
	] as const)(
		"should give the inviter a relation that fits a $eventType event",
		({ eventType, language, relation }) => {
			expect(sampleEventDetails(eventType, language).inviters[0].relation).toBe(relation);
		}
	);

	it("should give an anniversary couple and their years when the event is an anniversary", () => {
		const content = buildCardContent(sampleEventDetails("anniversary", "bn"));

		expect(content.honorees).toMatchObject({ kind: "pair", milestone: "২৫তম বিবাহবার্ষিকী" });
	});
});
