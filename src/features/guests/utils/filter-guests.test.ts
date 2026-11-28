import { buildGuestRow } from "../../../../test/factories/guest-row.factory";
import { describe, expect, it } from "vitest";

import { countGuestsByFilter, filterGuests } from "@/features/guests/utils/filter-guests";

const notSent = buildGuestRow({ name: "Mitu Begum", phone: "01556-781200" });
const sentNoAnswer = buildGuestRow({ name: "Mahmud Hasan", phone: "01674-332908", sent: true });
const coming = buildGuestRow({
	name: "Sadia Rahman",
	sent: true,
	opened: true,
	rsvp: { attending: true, partySize: 2 }
});
const notComing = buildGuestRow({
	name: "Arif Mollah",
	sent: true,
	opened: true,
	rsvp: { attending: false, partySize: 0 }
});
const overLimit = buildGuestRow({
	name: "Tanvir Chowdhury",
	sent: true,
	rsvp: { attending: true, partySize: 6 },
	overLimit: true
});
const guests = [notSent, sentNoAnswer, coming, notComing, overLimit];

describe("filterGuests", () => {
	it.each([
		["all", [notSent, sentNoAnswer, coming, notComing, overLimit]],
		["not-sent", [notSent]],
		["no-answer", [notSent, sentNoAnswer]],
		["coming", [coming, overLimit]],
		["not-coming", [notComing]],
		["over-limit", [overLimit]]
	] as const)("should keep the right guests when the filter is %s", (filter, expected) => {
		expect(filterGuests(guests, filter, "")).toEqual(expected);
	});

	it("should find a guest by part of their name, ignoring case", () => {
		expect(filterGuests(guests, "all", "rahMAN")).toEqual([coming]);
	});

	it("should find a guest by phone digits when the query has spaces or dashes", () => {
		expect(filterGuests(guests, "all", "01674 332")).toEqual([sentNoAnswer]);
	});

	it("should apply the search and the filter together", () => {
		expect(filterGuests(guests, "coming", "arif")).toEqual([]);
		expect(filterGuests(guests, "not-coming", "arif")).toEqual([notComing]);
	});

	it.each(["", "   "])("should keep every guest when the search is %j", query => {
		expect(filterGuests(guests, "all", query)).toHaveLength(guests.length);
	});

	it("should not match every phone number when the search has no digits", () => {
		expect(filterGuests(guests, "all", "zzz")).toEqual([]);
	});
});

describe("countGuestsByFilter", () => {
	it("should count the guests each filter shows", () => {
		expect(countGuestsByFilter(guests)).toEqual({
			all: 5,
			"not-sent": 1,
			"no-answer": 2,
			coming: 2,
			"not-coming": 1,
			"over-limit": 1
		});
	});

	it("should count zero everywhere when there are no guests", () => {
		expect(Object.values(countGuestsByFilter([]))).toEqual([0, 0, 0, 0, 0, 0]);
	});
});
