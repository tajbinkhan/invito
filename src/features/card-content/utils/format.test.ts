import { describe, expect, it } from "vitest";

import {
	formatEventDate,
	formatEventTime,
	formatNumber,
	formatOrdinal,
	localizeDigits
} from "@/features/card-content/utils/format";

describe("formatNumber", () => {
	it.each([
		{ value: 0, language: "bn", expected: "০" },
		{ value: 2026, language: "bn", expected: "২০২৬" },
		{ value: 1433, language: "bn", expected: "১৪৩৩" },
		{ value: 2026, language: "en", expected: "2026" }
	] as const)("should write $expected when the value is $value in $language", ({ value, language, expected }) => {
		expect(formatNumber(value, language)).toBe(expected);
	});
});

describe("formatEventDate", () => {
	// 13:30 in Dhaka on 12 Dec 2026 is 07:30 UTC.
	const reference = new Date("2026-12-12T07:30:00Z");

	it("should write the reference card's date when the event is Bengali in Dhaka", () => {
		expect(formatEventDate(reference, "Asia/Dhaka", "bn")).toBe("১২ ডিসেম্বর ২০২৬, শনিবার");
	});

	it("should write an English date when the event is English", () => {
		expect(formatEventDate(reference, "Asia/Dhaka", "en")).toBe("Saturday, 12 December 2026");
	});

	it("should use the event's time zone when it is a different day in UTC", () => {
		// 01:00 on 13 Dec in Dhaka is still 12 Dec in UTC.
		const lateNight = new Date("2026-12-12T19:00:00Z");

		expect(formatEventDate(lateNight, "Asia/Dhaka", "en")).toBe("Sunday, 13 December 2026");
		expect(formatEventDate(lateNight, "Europe/London", "en")).toBe("Saturday, 12 December 2026");
	});
});

describe("formatEventTime", () => {
	it.each([
		{ utc: "2026-12-12T07:30:00Z", expected: "দুপুর ১:৩০ টা" },
		{ utc: "2026-12-11T23:00:00Z", expected: "ভোর ৫:০০ টা" },
		{ utc: "2026-12-12T00:00:00Z", expected: "সকাল ৬:০০ টা" },
		{ utc: "2026-12-12T05:59:00Z", expected: "সকাল ১১:৫৯ টা" },
		{ utc: "2026-12-12T06:00:00Z", expected: "দুপুর ১২:০০ টা" },
		{ utc: "2026-12-12T09:00:00Z", expected: "বিকাল ৩:০০ টা" },
		{ utc: "2026-12-12T12:00:00Z", expected: "সন্ধ্যা ৬:০০ টা" },
		{ utc: "2026-12-12T13:30:00Z", expected: "সন্ধ্যা ৭:৩০ টা" },
		{ utc: "2026-12-12T14:00:00Z", expected: "রাত ৮:০০ টা" },
		{ utc: "2026-12-12T18:00:00Z", expected: "রাত ১২:০০ টা" }
	])("should write $expected when a Bengali event in Dhaka starts at $utc", ({ utc, expected }) => {
		expect(formatEventTime(new Date(utc), "Asia/Dhaka", "bn")).toBe(expected);
	});

	it("should write a 12-hour English time when the event is English", () => {
		expect(formatEventTime(new Date("2026-12-12T07:30:00Z"), "Asia/Dhaka", "en")).toBe("1:30 PM");
	});

	it("should use the event's time zone when it is not Dhaka", () => {
		expect(formatEventTime(new Date("2026-07-01T17:00:00Z"), "Europe/London", "en")).toBe(
			"6:00 PM"
		);
	});
});

describe("formatOrdinal", () => {
	it.each([
		{ value: 1, language: "bn", expected: "১ম" },
		{ value: 2, language: "bn", expected: "২য়" },
		{ value: 3, language: "bn", expected: "৩য়" },
		{ value: 4, language: "bn", expected: "৪র্থ" },
		{ value: 5, language: "bn", expected: "৫ম" },
		{ value: 6, language: "bn", expected: "৬ষ্ঠ" },
		{ value: 10, language: "bn", expected: "১০ম" },
		{ value: 11, language: "bn", expected: "১১তম" },
		{ value: 25, language: "bn", expected: "২৫তম" },
		{ value: 1, language: "en", expected: "1st" },
		{ value: 2, language: "en", expected: "2nd" },
		{ value: 3, language: "en", expected: "3rd" },
		{ value: 11, language: "en", expected: "11th" },
		{ value: 22, language: "en", expected: "22nd" },
		{ value: 25, language: "en", expected: "25th" }
	] as const)("should write $expected when the value is $value in $language", ({ value, language, expected }) => {
		expect(formatOrdinal(value, language)).toBe(expected);
	});
});

describe("localizeDigits", () => {
	it.each([
		{ value: "01740-913775", language: "bn", expected: "০১৭৪০-৯১৩৭৭৫" },
		{ value: "+880 1700", language: "bn", expected: "+৮৮০ ১৭০০" },
		{ value: "01740-913775", language: "en", expected: "01740-913775" },
		{ value: "", language: "bn", expected: "" }
	] as const)("should write $expected when the text is $value in $language", ({ value, language, expected }) => {
		expect(localizeDigits(value, language)).toBe(expected);
	});
});
