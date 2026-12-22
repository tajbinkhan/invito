import { describe, expect, it } from "vitest";

import { type ShareStep, isReminder, shareStep } from "@/features/sharing/utils/share-step";

const sentAt = new Date("2026-12-01T10:00:00Z");
const longAfterSending = new Date("2026-12-05T10:00:00Z");
const openEvent = { startsAt: new Date("2026-12-12T07:30:00Z"), rsvpDeadline: null };
const sentGuest = { sentAt, remindedAt: null, rsvp: null };

describe("shareStep", () => {
	it("should invite a guest whose invitation was never sent", () => {
		const step = shareStep({ ...sentGuest, sentAt: null }, openEvent, longAfterSending);

		expect(step).toBe("invite");
	});

	it.each<[string, string, ShareStep]>([
		["at once", "2026-12-01T10:00:00Z", "resend"],
		["just under a day later", "2026-12-02T09:59:59.999Z", "resend"],
		["exactly a day later", "2026-12-02T10:00:00Z", "remind"],
		["just over a day later", "2026-12-02T10:00:00.001Z", "remind"]
	])("should pick the step for an unanswered invitation %s", (_, now, expected) => {
		expect(shareStep(sentGuest, openEvent, new Date(now))).toBe(expected);
	});

	it("should offer another reminder when the guest was reminded and has not answered", () => {
		const step = shareStep(
			{ ...sentGuest, remindedAt: new Date("2026-12-03T10:00:00Z") },
			openEvent,
			longAfterSending
		);

		expect(step).toBe("remind-again");
	});

	it.each([
		["not reminded", null],
		["reminded", new Date("2026-12-03T10:00:00Z")]
	])("should not remind a guest who answered and was %s", (_, remindedAt) => {
		const answered = { sentAt, remindedAt, rsvp: { attending: false, partySize: 0 } };

		expect(shareStep(answered, openEvent, longAfterSending)).toBe("resend");
	});

	it.each<[string, Date | null, string, ShareStep]>([
		["before the deadline", new Date("2026-12-08T18:00:00Z"), "2026-12-08T17:59:59.999Z", "remind"],
		["at the deadline", new Date("2026-12-08T18:00:00Z"), "2026-12-08T18:00:00Z", "resend"],
		["after the deadline", new Date("2026-12-08T18:00:00Z"), "2026-12-08T18:00:00.001Z", "resend"],
		["before the start, with no deadline", null, "2026-12-12T07:29:59.999Z", "remind"],
		["at the start, with no deadline", null, "2026-12-12T07:30:00Z", "resend"]
	])("should only remind while guests can still answer: %s", (_, rsvpDeadline, now, expected) => {
		expect(shareStep(sentGuest, { ...openEvent, rsvpDeadline }, new Date(now))).toBe(expected);
	});
});

describe("isReminder", () => {
	it.each<[ShareStep, boolean]>([
		["invite", false],
		["resend", false],
		["remind", true],
		["remind-again", true]
	])("should tell whether %s sends the reminder", (step, expected) => {
		expect(isReminder(step)).toBe(expected);
	});
});
