import { describe, expect, it } from "vitest";

import {
	instantToZonedDateTime,
	isTimeZone,
	zonedDateTimeToInstant
} from "@/features/invitations/utils/zoned-time";

describe("zonedDateTimeToInstant", () => {
	it.each([
		{ date: "2026-12-12", time: "13:30", zone: "Asia/Dhaka", expected: "2026-12-12T07:30:00.000Z" },
		{ date: "2026-12-13", time: "01:00", zone: "Asia/Dhaka", expected: "2026-12-12T19:00:00.000Z" },
		{ date: "2026-01-15", time: "18:00", zone: "Europe/London", expected: "2026-01-15T18:00:00.000Z" },
		{ date: "2026-07-15", time: "18:00", zone: "Europe/London", expected: "2026-07-15T17:00:00.000Z" },
		{ date: "2026-07-15", time: "18:00", zone: "America/New_York", expected: "2026-07-15T22:00:00.000Z" },
		{ date: "2026-12-12", time: "13:30", zone: "Asia/Kolkata", expected: "2026-12-12T08:00:00.000Z" }
	])("should give $expected when it is $time on $date in $zone", ({ date, time, zone, expected }) => {
		expect(zonedDateTimeToInstant(date, time, zone)?.toISOString()).toBe(expected);
	});

	it.each([
		{ date: "", time: "13:30", zone: "Asia/Dhaka" },
		{ date: "2026-02-30", time: "13:30", zone: "Asia/Dhaka" },
		{ date: "2026-12-12", time: "25:00", zone: "Asia/Dhaka" },
		{ date: "2026-12-12", time: "", zone: "Asia/Dhaka" },
		{ date: "2026-12-12", time: "13:30", zone: "Mars/Olympus" }
	])("should return null when the date is $date, the time $time and the zone $zone", ({ date, time, zone }) => {
		expect(zonedDateTimeToInstant(date, time, zone)).toBeNull();
	});
});

describe("instantToZonedDateTime", () => {
	it.each([
		{ utc: "2026-12-12T07:30:00Z", zone: "Asia/Dhaka", expected: { date: "2026-12-12", time: "13:30" } },
		{ utc: "2026-12-12T19:00:00Z", zone: "Asia/Dhaka", expected: { date: "2026-12-13", time: "01:00" } },
		{ utc: "2026-07-15T17:00:00Z", zone: "Europe/London", expected: { date: "2026-07-15", time: "18:00" } }
	])("should give the local date and time when the instant is $utc in $zone", ({ utc, zone, expected }) => {
		expect(instantToZonedDateTime(new Date(utc), zone)).toEqual(expected);
	});
});

describe("isTimeZone", () => {
	it.each([
		{ zone: "Asia/Dhaka", expected: true },
		{ zone: "Europe/London", expected: true },
		{ zone: "Mars/Olympus", expected: false },
		{ zone: "", expected: false }
	])("should be $expected when the zone is $zone", ({ zone, expected }) => {
		expect(isTimeZone(zone)).toBe(expected);
	});
});
