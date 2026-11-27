import { describe, expect, it } from "vitest";

import { countdownTo, formatCountdown } from "@/features/guest-page/utils/countdown";

// 12 December 2026, 13:30 in Dhaka (UTC+6).
const startsAt = new Date("2026-12-12T07:30:00Z");

describe("countdownTo", () => {
	it.each([
		[
			"one second before the start",
			"2026-12-12T07:29:59Z",
			{ days: 0, hours: 0, minutes: 0, seconds: 1 }
		],
		[
			"exactly one day before",
			"2026-12-11T07:30:00Z",
			{ days: 1, hours: 0, minutes: 0, seconds: 0 }
		],
		[
			"just under a day before",
			"2026-12-11T07:30:01Z",
			{ days: 0, hours: 23, minutes: 59, seconds: 59 }
		],
		[
			"a few days and hours before",
			"2026-12-09T04:15:30Z",
			{ days: 3, hours: 3, minutes: 14, seconds: 30 }
		]
	])("should count the time left when it is %s", (_, now, expected) => {
		expect(countdownTo(startsAt, new Date(now))).toEqual(expected);
	});

	it.each([
		["at the start", "2026-12-12T07:30:00Z"],
		["after the start", "2026-12-12T09:00:00Z"]
	])("should return null %s", (_, now) => {
		expect(countdownTo(startsAt, new Date(now))).toBeNull();
	});

	it("should count to the start in the event's time zone, not midnight UTC", () => {
		// Midnight UTC on the day is 06:00 in Dhaka: the event is still 7.5 hours away.
		expect(countdownTo(startsAt, new Date("2026-12-12T00:00:00Z"))).toEqual({
			days: 0,
			hours: 7,
			minutes: 30,
			seconds: 0
		});
	});
});

describe("formatCountdown", () => {
	const left = { days: 12, hours: 3, minutes: 1, seconds: 0 };

	it("should give Bengali digits and units on a Bengali event", () => {
		expect(formatCountdown(left, "bn")).toEqual([
			{ value: "১২", unit: "দিন" },
			{ value: "৩", unit: "ঘণ্টা" },
			{ value: "১", unit: "মিনিট" },
			{ value: "০", unit: "সেকেন্ড" }
		]);
	});

	it("should give English units, singular for one, on an English event", () => {
		expect(formatCountdown(left, "en")).toEqual([
			{ value: "12", unit: "days" },
			{ value: "3", unit: "hours" },
			{ value: "1", unit: "minute" },
			{ value: "0", unit: "seconds" }
		]);
	});
});
