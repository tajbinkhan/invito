import { describe, expect, it } from "vitest";

import { zonedDateTimeToInstant } from "@/features/invitations/utils/zoned-time";

import { buildIcs, escapeIcsText, foldIcsLine } from "./build-ics";

const stamp = new Date("2026-11-20T10:00:00Z");

function event(overrides: Partial<Parameters<typeof buildIcs>[0]> = {}) {
	return {
		uid: "abc123@invito",
		title: "Walima",
		startsAt: new Date("2026-12-12T07:30:00Z"),
		venueName: "Rose Garden",
		address: "House 4, Dhaka",
		stamp,
		...overrides
	};
}

/** Logical lines: folds undone. */
function unfolded(ics: string): string[] {
	return ics.replace(/\r\n /g, "").split("\r\n");
}

function zonedStart(date: string, time: string, zone: string): Date {
	const instant = zonedDateTimeToInstant(date, time, zone);
	if (!instant) throw new Error("bad test input");
	return instant;
}

describe("buildIcs", () => {
	it("should wrap one VEVENT in a VCALENDAR with CRLF line endings", () => {
		const ics = buildIcs(event());
		expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
		expect(ics.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n")).toBe(true);
		expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
	});

	it("should write the UID, DTSTAMP, title and location", () => {
		const out = unfolded(buildIcs(event()));
		expect(out).toContain("UID:abc123@invito");
		expect(out).toContain("DTSTAMP:20261120T100000Z");
		expect(out).toContain("SUMMARY:Walima");
		expect(out).toContain("LOCATION:Rose Garden\\, House 4\\, Dhaka");
	});

	it.each([
		// Asia/Dhaka is UTC+6 all year.
		["Asia/Dhaka", "2026-12-12", "13:30", "20261212T073000Z", "20261212T103000Z"],
		// New York: UTC-5 in winter, UTC-4 in summer (daylight saving).
		["America/New_York", "2026-12-12", "13:30", "20261212T183000Z", "20261212T213000Z"],
		["America/New_York", "2026-07-12", "13:30", "20260712T173000Z", "20260712T203000Z"],
		// London in summer is UTC+1.
		["Europe/London", "2026-07-12", "13:30", "20260712T123000Z", "20260712T153000Z"]
	])("should write %s %s %s as UTC %s ending %s", (zone, date, time, start, end) => {
		const out = unfolded(buildIcs(event({ startsAt: zonedStart(date, time, zone) })));
		expect(out).toContain(`DTSTART:${start}`);
		expect(out).toContain(`DTEND:${end}`);
	});

	it("should end three hours after the start by default and honour a given duration", () => {
		expect(unfolded(buildIcs(event()))).toContain("DTEND:20261212T103000Z");
		expect(unfolded(buildIcs(event({ durationMinutes: 90 })))).toContain("DTEND:20261212T090000Z");
	});

	it("should leave LOCATION out when there is no venue or address", () => {
		const out = unfolded(buildIcs(event({ venueName: "", address: "" })));
		expect(out.some(line => line.startsWith("LOCATION"))).toBe(false);
	});

	it("should keep every physical line within 75 octets, Bengali included", () => {
		const title = "বিবাহ ওয়ালিমা অনুষ্ঠান ".repeat(8).trim();
		const ics = buildIcs(event({ title, address: "ঢাকা ".repeat(40).trim() }));
		const encoder = new TextEncoder();
		for (const line of ics.split("\r\n")) {
			expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
		}
		expect(unfolded(ics)).toContain(`SUMMARY:${title}`);
	});
});

describe("escapeIcsText", () => {
	it.each([
		["a,b", "a\\,b"],
		["a;b", "a\\;b"],
		["a\\b", "a\\\\b"],
		["a\nb", "a\\nb"],
		["a\r\nb", "a\\nb"],
		["plain", "plain"],
		["", ""]
	])("should turn %j into %j", (input, expected) => {
		expect(escapeIcsText(input)).toBe(expected);
	});
});

describe("foldIcsLine", () => {
	it.each([
		[74, 1],
		[75, 1],
		[76, 2],
		[200, 3]
	])("should fold a %i character ASCII line into %i physical lines", (length, count) => {
		const folded = foldIcsLine("x".repeat(length));
		expect(folded.split("\r\n")).toHaveLength(count);
		for (const line of folded.split("\r\n")) expect(line.length).toBeLessThanOrEqual(75);
		expect(folded.replace(/\r\n /g, "")).toBe("x".repeat(length));
	});

	it("should never split a multi-byte character", () => {
		const text = "অ".repeat(60); // 3 octets each
		const folded = foldIcsLine(text);
		expect(folded.replace(/\r\n /g, "")).toBe(text);
		for (const line of folded.split("\r\n")) {
			expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
		}
	});
});
