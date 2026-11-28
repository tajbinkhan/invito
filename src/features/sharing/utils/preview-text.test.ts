import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { describe, expect, it } from "vitest";

import type { CardContent, CardHonorees } from "@/features/card-content/types/card-content";
import { type FitLimits, fitText, previewLines } from "@/features/sharing/utils/preview-text";

// An English card with the given honorees and title.
function cardWith(honorees: CardHonorees, title = "Walima Invitation"): CardContent {
	const { card } = buildGuestPage({ details: { language: "en", title } });
	return { ...card, honorees, title };
}

describe("previewLines", () => {
	it("should put the card's 'and' between a couple's names when the event is a wedding", () => {
		const card = cardWith({
			kind: "couple",
			first: { name: "Rafiq Ahmed", parents: "Father: Karim Ahmed" },
			second: { name: "Nadia Islam", parents: "" }
		});

		expect(previewLines(card)).toEqual([
			{ role: "name", text: "Rafiq Ahmed" },
			{ role: "and", text: "&" },
			{ role: "name", text: "Nadia Islam" }
		]);
	});

	it("should use the Bengali 'and' when the event is in Bengali", () => {
		const { card } = buildGuestPage({ details: { language: "bn" } });

		expect(previewLines(card)[1]).toEqual({ role: "and", text: "ও" });
	});

	it("should add a pair's milestone under their names when the event is an anniversary", () => {
		const card = cardWith({
			kind: "pair",
			first: "Selim",
			second: "Rina",
			milestone: "25th anniversary"
		});

		expect(previewLines(card)).toEqual([
			{ role: "name", text: "Selim" },
			{ role: "and", text: "&" },
			{ role: "name", text: "Rina" },
			{ role: "note", text: "25th anniversary" }
		]);
	});

	it("should show one person's name and milestone when the event is a birthday", () => {
		const card = cardWith({ kind: "person", name: "Tania", milestone: "5th birthday" });

		expect(previewLines(card)).toEqual([
			{ role: "name", text: "Tania" },
			{ role: "note", text: "5th birthday" }
		]);
	});

	it("should drop an empty milestone", () => {
		const card = cardWith({ kind: "person", name: "Tania", milestone: "" });

		expect(previewLines(card)).toEqual([{ role: "name", text: "Tania" }]);
	});

	it("should show the one name without 'and' when the other name is empty", () => {
		const card = cardWith({
			kind: "couple",
			first: { name: "Rafiq Ahmed", parents: "" },
			second: { name: "  ", parents: "" }
		});

		expect(previewLines(card)).toEqual([{ role: "name", text: "Rafiq Ahmed" }]);
	});

	it.each<[string, CardHonorees]>([
		["has no honorees", { kind: "none" }],
		["has only empty names", { kind: "person", name: " ", milestone: "5th birthday" }]
	])("should show the title when the event %s", (_, honorees) => {
		expect(previewLines(cardWith(honorees, "Family Dinner"))).toEqual([
			{ role: "name", text: "Family Dinner" }
		]);
	});

	it("should show nothing when the event has no names and no title", () => {
		expect(previewLines(cardWith({ kind: "none" }, ""))).toEqual([]);
	});
});

describe("fitText", () => {
	// Every character is half the font size wide.
	const measure = (text: string, size: number) => text.length * size * 0.5;
	const limits: FitLimits = {
		maxWidth: 400,
		maxSize: 100,
		minSize: 40,
		wrapBelow: 80,
		maxLines: 2
	};

	it.each([
		// 8 characters at 100 px is exactly 400 px wide.
		["fits exactly at the largest size", "abcdefgh", { size: 100, lines: ["abcdefgh"] }],
		["is narrower than the limit", "abc", { size: 100, lines: ["abc"] }],
		// 9 characters fit on one line from 88 px down (9 x 44 = 396).
		["is one character too wide", "abcdefghi", { size: 88, lines: ["abcdefghi"] }],
		// 10 characters fit on one line at 80 px, the wrapBelow size (10 x 40 = 400).
		["fits on one line at the wrapBelow size", "abcdefghij", { size: 80, lines: ["abcdefghij"] }]
	])("should keep the text on one line when it %s", (_, text, expected) => {
		expect(fitText(text, measure, limits)).toEqual(expected);
	});

	it("should wrap at the wrapBelow size rather than shrink below it on one line", () => {
		// "Abdullah Al Mamun" (17 characters) needs 46 px on one line, below 80.
		// It would wrap at 100 px too, but wrapped text stays at 80 px or less,
		// where a line holds 10 characters.
		expect(fitText("Abdullah Al Mamun", measure, limits)).toEqual({
			size: 80,
			lines: ["Abdullah", "Al Mamun"]
		});
	});

	it("should split two lines evenly when greedy wrapping would leave a short last line", () => {
		// Greedy wrap at 80 px gives "Aaaa Bb Cc" and "Dddd".
		expect(fitText("Aaaa Bb Cc Dddd", measure, limits)).toEqual({
			size: 80,
			lines: ["Aaaa Bb", "Cc Dddd"]
		});
	});

	it("should shrink wrapped text until it fits in maxLines", () => {
		// At 80 px this needs three lines. At 56 px a line holds 14 characters.
		expect(fitText("Abdullah Al Mamunur Rashid", measure, limits)).toEqual({
			size: 56,
			lines: ["Abdullah Al", "Mamunur Rashid"]
		});
	});

	it("should shrink a single long word on one line when it cannot wrap", () => {
		// 16 characters fit at 50 px (16 x 25 = 400).
		expect(fitText("Abcdefghijklmnop", measure, limits)).toEqual({
			size: 50,
			lines: ["Abcdefghijklmnop"]
		});
	});

	it("should give the smallest size on one line when nothing fits", () => {
		expect(fitText("a".repeat(30), measure, limits)).toEqual({ size: 40, lines: ["a".repeat(30)] });
	});

	it("should trim the text before fitting", () => {
		expect(fitText("  abc  ", measure, limits)).toEqual({ size: 100, lines: ["abc"] });
	});
});
