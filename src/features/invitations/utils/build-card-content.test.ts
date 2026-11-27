import { describe, expect, it } from "vitest";

import { buildCardContent } from "@/features/invitations/utils/build-card-content";

import { buildEventDetails } from "../../../../test/factories/event-details.factory";

describe("buildCardContent", () => {
	it("should print the reference card's date lines when the event is a Bengali walima on 12 December 2026", () => {
		const content = buildCardContent(buildEventDetails());

		expect(content).toMatchObject({
			language: "bn",
			dateLabel: "১২ ডিসেম্বর ২০২৬, শনিবার",
			bengaliDate: "২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ",
			timeLabel: "দুপুর ১:৩০ টা",
			labels: { date: "তারিখ", time: "সময়", venue: "স্থান", and: "ও" }
		});
	});

	it("should print the host's Bengali date when they overwrote it", () => {
		const content = buildCardContent(buildEventDetails({ bengaliDate: "২৮ অগ্রহায়ণ ১৪৩৩" }));

		expect(content.bengaliDate).toBe("২৮ অগ্রহায়ণ ১৪৩৩");
	});

	it("should leave out the Bengali date and use English labels when the event is English", () => {
		const content = buildCardContent(buildEventDetails({ language: "en" }));

		expect(content).toMatchObject({
			language: "en",
			dateLabel: "Saturday, 12 December 2026",
			bengaliDate: "",
			timeLabel: "1:30 PM",
			labels: { date: "Date", time: "Time", venue: "Venue", and: "&" }
		});
	});

	it("should leave the date lines empty when the host has not picked a date yet", () => {
		const content = buildCardContent(buildEventDetails({ date: "", startTime: "" }));

		expect(content).toMatchObject({ dateLabel: "", bengaliDate: "", timeLabel: "" });
	});

	it("should name the groom and bride with their parents when the event is a wedding", () => {
		const content = buildCardContent(
			buildEventDetails({
				eventType: "wedding",
				honorees: {
					type: "wedding",
					groom: { name: "Rafiq", parents: "Father: Karim" },
					bride: { name: "Nadia", parents: "" }
				}
			})
		);

		expect(content.honorees).toEqual({
			kind: "couple",
			first: { name: "Rafiq", parents: "Father: Karim" },
			second: { name: "Nadia", parents: "" }
		});
	});

	it.each([
		{ language: "bn", milestone: "২৫তম বিবাহবার্ষিকী" },
		{ language: "en", milestone: "25th wedding anniversary" }
	] as const)("should print the anniversary years when the language is $language", ({ language, milestone }) => {
		const content = buildCardContent(
			buildEventDetails({
				eventType: "anniversary",
				language,
				honorees: { type: "anniversary", partnerOne: "Selim", partnerTwo: "Rina", years: 25 }
			})
		);

		expect(content.honorees).toEqual({ kind: "pair", first: "Selim", second: "Rina", milestone });
	});

	it("should leave the anniversary milestone empty when the years are not entered yet", () => {
		const content = buildCardContent(
			buildEventDetails({
				eventType: "anniversary",
				honorees: { type: "anniversary", partnerOne: "Selim", partnerTwo: "Rina", years: Number.NaN }
			})
		);

		expect(content.honorees).toMatchObject({ kind: "pair", milestone: "" });
	});

	it.each([
		{ age: 5, language: "bn", milestone: "৫ম জন্মদিন" },
		{ age: 1, language: "en", milestone: "1st birthday" },
		{ age: undefined, language: "en", milestone: "" }
	] as const)("should print '$milestone' when a birthday age is $age in $language", ({ age, language, milestone }) => {
		const content = buildCardContent(
			buildEventDetails({
				eventType: "birthday",
				language,
				honorees: { type: "birthday", name: "Tania", age }
			})
		);

		expect(content.honorees).toEqual({ kind: "person", name: "Tania", milestone });
	});

	it("should print no honorees when the event type is Other", () => {
		const content = buildCardContent(
			buildEventDetails({ eventType: "other", honorees: { type: "other" } })
		);

		expect(content.honorees).toEqual({ kind: "none" });
	});

	it("should print the Bismillah and the marriage verse when a walima has the block on", () => {
		const content = buildCardContent(buildEventDetails({ bismillah: true }));

		expect(content.bismillah?.text).toBe("بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ");
		expect(content.bismillah?.verse?.reference).toBe("সূরা আর-রূম, আয়াত ২১");
	});

	it("should print the Bismillah without the marriage verse when a birthday has the block on", () => {
		const content = buildCardContent(
			buildEventDetails({
				eventType: "birthday",
				honorees: { type: "birthday", name: "Tania" },
				bismillah: true
			})
		);

		expect(content.bismillah).toEqual({ text: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ", verse: null });
	});

	it("should print no Bismillah block when it is switched off", () => {
		expect(buildCardContent(buildEventDetails({ bismillah: false })).bismillah).toBeNull();
	});

	it("should write inviter phone numbers in Bengali digits and skip unnamed inviters on a Bengali card", () => {
		const content = buildCardContent(
			buildEventDetails({
				inviters: [
					{ name: "Karim", relation: "Groom's father", phone: "01700-123456" },
					{ name: " ", relation: "", phone: "" }
				]
			})
		);

		expect(content.inviters).toEqual([
			{ name: "Karim", relation: "Groom's father", phone: "০১৭০০-১২৩৪৫৬" }
		]);
	});
});
