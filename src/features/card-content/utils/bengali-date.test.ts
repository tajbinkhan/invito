import { describe, expect, it } from "vitest";

import { formatBengaliDate, toBengaliDate } from "@/features/card-content/utils/bengali-date";

describe("toBengaliDate", () => {
	// Bangladesh revised calendar (2019). Known anchors: Pohela Boishakh is
	// 14 April, Victory Day (16 Dec) is 1 Poush, Ekushe (21 Feb) is 8 Falgun,
	// Independence Day (26 Mar) is 12 Choitro.
	it.each([
		{ date: "2026-04-13", expected: { day: 30, month: 12, year: 1432 } },
		{ date: "2026-04-14", expected: { day: 1, month: 1, year: 1433 } },
		{ date: "2026-05-14", expected: { day: 31, month: 1, year: 1433 } },
		{ date: "2026-05-15", expected: { day: 1, month: 2, year: 1433 } },
		{ date: "2026-10-16", expected: { day: 31, month: 6, year: 1433 } },
		{ date: "2026-10-17", expected: { day: 1, month: 7, year: 1433 } },
		{ date: "2026-12-12", expected: { day: 27, month: 8, year: 1433 } },
		{ date: "2026-12-15", expected: { day: 30, month: 8, year: 1433 } },
		{ date: "2026-12-16", expected: { day: 1, month: 9, year: 1433 } },
		{ date: "2027-02-13", expected: { day: 30, month: 10, year: 1433 } },
		{ date: "2027-02-14", expected: { day: 1, month: 11, year: 1433 } },
		{ date: "2027-02-21", expected: { day: 8, month: 11, year: 1433 } },
		{ date: "2027-03-26", expected: { day: 12, month: 12, year: 1433 } },
		{ date: "2027-04-13", expected: { day: 30, month: 12, year: 1433 } }
	])("should give $expected.day/$expected.month/$expected.year when the date is $date", ({ date, expected }) => {
		expect(toBengaliDate(date)).toEqual(expected);
	});

	it.each([
		{ label: "non-leap 2027", lastDay: "2027-03-14", falgunDays: 29, nextDay: "2027-03-15" },
		{ label: "leap 2028", lastDay: "2028-03-14", falgunDays: 30, nextDay: "2028-03-15" }
	])(
		"should end Falgun after $falgunDays days when the year is $label",
		({ lastDay, falgunDays, nextDay }) => {
			expect(toBengaliDate(lastDay)).toMatchObject({ day: falgunDays, month: 11 });
			expect(toBengaliDate(nextDay)).toMatchObject({ day: 1, month: 12 });
		}
	);

	it("should count 29 February in a leap year as a Falgun day", () => {
		expect(toBengaliDate("2028-02-29")).toEqual({ day: 16, month: 11, year: 1434 });
	});

	it.each(["", "2026-13-01", "2026-02-30", "12/12/2026", "not a date"])(
		"should return null when the date is %j",
		date => {
			expect(toBengaliDate(date)).toBeNull();
		}
	);
});

describe("formatBengaliDate", () => {
	it("should write the reference card's date when the date is 12 December 2026", () => {
		expect(formatBengaliDate("2026-12-12")).toBe("২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ");
	});

	it.each([
		{ date: "2026-04-14", expected: "১ বৈশাখ ১৪৩৩ বঙ্গাব্দ" },
		{ date: "2026-04-13", expected: "৩০ চৈত্র ১৪৩২ বঙ্গাব্দ" },
		{ date: "2027-02-14", expected: "১ ফাল্গুন ১৪৩৩ বঙ্গাব্দ" }
	])("should write $expected when the date is $date", ({ date, expected }) => {
		expect(formatBengaliDate(date)).toBe(expected);
	});

	it("should return an empty string when the date is invalid", () => {
		expect(formatBengaliDate("")).toBe("");
	});
});
