import { describe, expect, it } from "vitest";

import { eventLanguages } from "@/features/card-content/types/event-language";
import { eventTypes } from "@/features/card-content/types/event-type";
import {
	defaultBismillah,
	defaultWording
} from "@/features/card-content/utils/default-wording";

const bengaliLetters = /[ঀ-৿]/;

describe("defaultWording", () => {
	const everyTypeAndLanguage = eventTypes.flatMap(eventType =>
		eventLanguages.map(language => ({ eventType, language }))
	);

	it.each(everyTypeAndLanguage)(
		"should give a title and a greeting when the event is $eventType in $language",
		({ eventType, language }) => {
			const wording = defaultWording(eventType, language);

			expect(wording.title.trim()).not.toBe("");
			expect(wording.greeting.trim()).not.toBe("");
		}
	);

	it.each(everyTypeAndLanguage)(
		"should write the wording in the event language when the event is $eventType in $language",
		({ eventType, language }) => {
			const { title, greeting } = defaultWording(eventType, language);

			const expectBengali = language === "bn";
			expect(bengaliLetters.test(title)).toBe(expectBengali);
			expect(bengaliLetters.test(greeting)).toBe(expectBengali);
		}
	);

	it.each(eventLanguages)("should give each event type its own title when the language is %s", language => {
		const titles = eventTypes.map(eventType => defaultWording(eventType, language).title);

		expect(new Set(titles).size).toBe(eventTypes.length);
	});

	it("should use the reference card's title when the event is a Bengali walima", () => {
		expect(defaultWording("walima", "bn").title).toBe("ওয়ালিমার দাওয়াত");
	});

	it("should name the occasion in the English greeting when the event is an English walima", () => {
		expect(defaultWording("walima", "en")).toEqual({
			title: "Walima Invitation",
			greeting:
				"Assalamu alaikum.\nBy the grace of Almighty Allah, we warmly invite you and your family to the walima held on the occasion of the wedding."
		});
	});
});

describe("defaultBismillah", () => {
	it.each([
		{ eventType: "wedding", expected: true },
		{ eventType: "walima", expected: true },
		{ eventType: "holud", expected: true },
		{ eventType: "engagement", expected: false },
		{ eventType: "anniversary", expected: false },
		{ eventType: "birthday", expected: false },
		{ eventType: "other", expected: false }
	] as const)("should be $expected when the event is $eventType", ({ eventType, expected }) => {
		expect(defaultBismillah(eventType)).toBe(expected);
	});
});
