import { describe, expect, it } from "vitest";

import { calendarDaysUntil, describeDaysUntil } from "./days-until";

// 28 Nov 2026, 4 PM in Dhaka (UTC+6).
const now = new Date("2026-11-28T10:00:00Z");

describe("calendarDaysUntil", () => {
	it("should count calendar days in the event's time zone when the time of day differs", () => {
		// 3 Jan 2027, 7 PM in Dhaka: 36 calendar days away, though more than 36 × 24 hours.
		expect(calendarDaysUntil(new Date("2027-01-03T13:00:00Z"), "Asia/Dhaka", now)).toBe(36);
	});

	it("should use the event's time zone when the host's day differs", () => {
		// 1 AM on 29 Nov in Dhaka is still 28 Nov in London.
		const startsAt = new Date("2026-11-28T19:00:00Z");
		expect(calendarDaysUntil(startsAt, "Asia/Dhaka", now)).toBe(1);
		expect(calendarDaysUntil(startsAt, "Europe/London", now)).toBe(0);
	});
});

describe("describeDaysUntil", () => {
	it.each([
		["later the same day", "2026-11-28T14:00:00Z", "Today"],
		["the next day", "2026-11-29T07:30:00Z", "Tomorrow"],
		["two weeks away", "2026-12-12T07:30:00Z", "In 14 days"],
		["already started", "2026-11-28T09:00:00Z", "Started"],
		["starting this instant", "2026-11-28T10:00:00Z", "Started"]
	])("should say the right words when the event is %s", (_, startsAt, expected) => {
		expect(describeDaysUntil(new Date(startsAt), "Asia/Dhaka", now)).toBe(expected);
	});
});
