import { describe, expect, it } from "vitest";

import { guestPageText } from "@/features/guest-page/utils/guest-page-text";
import { joinOutcome } from "@/features/guest-page/utils/join-outcome";
import type { JoinEventLinkActionResult } from "@/features/invitations/types/event-link";

const en = guestPageText.en.rsvp;

describe("joinOutcome", () => {
	it("should open the visitor's own invitation when they joined", () => {
		expect(joinOutcome({ status: "joined", code: "AbCd" }, en, "en")).toEqual({
			kind: "open",
			code: "AbCd"
		});
	});

	it("should name the event's seat limit in the event language when the party size does not fit", () => {
		expect(
			joinOutcome({ status: "party-size", seatLimit: 3 }, guestPageText.bn.rsvp, "bn")
		).toEqual({
			kind: "party-size",
			seatLimit: 3,
			message: "১ থেকে ৩ জনের মধ্যে বেছে নিন।"
		});
	});

	it.each<[JoinEventLinkActionResult, string]>([
		[{ status: "unavailable" }, en.unavailable],
		[{ status: "preview" }, en.previewOff],
		[{ status: "invalid" }, en.failed],
		[{ status: "busy" }, en.failed]
	])("should show a form error when the result is %j", (result, message) => {
		expect(joinOutcome(result, en, "en")).toEqual({ kind: "error", message });
	});

	it("should show no form error when RSVPs closed, because the RSVP tab shows the closed panel", () => {
		expect(joinOutcome({ status: "closed" }, en, "en")).toEqual({ kind: "none" });
	});
});
