import { buildGuest } from "../../../../test/factories/guest.factory";
import { describe, expect, it } from "vitest";

import { type GuestRowContext, toGuestRow } from "@/features/guests/utils/guest-row";

const context: GuestRowContext = {
	appUrl: "https://invito.test",
	event: {
		startsAt: new Date("2026-12-12T07:30:00Z"),
		rsvpDeadline: null,
		timeZone: "Asia/Dhaka"
	},
	now: new Date("2026-12-09T10:00:00Z")
};

describe("toGuestRow", () => {
	it("should have no reminder date when the guest was never reminded", () => {
		const row = toGuestRow(buildGuest({ sentAt: new Date("2026-12-01T10:00:00Z") }), context);

		expect(row).toMatchObject({ sent: true, reminded: null, shareStep: "remind" });
	});

	it("should show the day of the last reminder in the event's time zone", () => {
		// 20:00 UTC on the 7th is 02:00 on the 8th in Dhaka.
		const guest = buildGuest({
			sentAt: new Date("2026-12-01T10:00:00Z"),
			remindedAt: new Date("2026-12-07T20:00:00Z")
		});

		const row = toGuestRow(guest, context);

		expect(row).toMatchObject({ reminded: "8 Dec", shareStep: "remind-again" });
	});
});
