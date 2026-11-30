import { buildGuestRow } from "../../../../test/factories/guest-row.factory";
import { describe, expect, it } from "vitest";

import { applyGuestChange } from "@/features/guests/utils/apply-guest-change";
import type { GuestDetailsValues } from "@/features/invitations/schemas/guest-schemas";

function details(overrides: Partial<GuestDetailsValues> = {}): GuestDetailsValues {
	return { name: "Rahim Uddin", phone: "", seatLimit: undefined, design: "event", ...overrides };
}

describe("applyGuestChange", () => {
	it("should drop only the removed guest when the change is a removal", () => {
		const kept = buildGuestRow({ name: "Mitu Begum" });
		const removed = buildGuestRow({ name: "Arif Mollah" });

		const result = applyGuestChange([kept, removed], { type: "remove", guestId: removed.id });

		expect(result).toEqual([kept]);
	});

	it("should leave the list as it is when the removed guest is not on it", () => {
		const guests = [buildGuestRow()];

		const result = applyGuestChange(guests, { type: "remove", guestId: "missing" });

		expect(result).toEqual(guests);
	});

	it("should show the new name, phone and design when a guest is edited", () => {
		const other = buildGuestRow({ name: "Mitu Begum" });
		const edited = buildGuestRow({ name: "Rahim" });

		const result = applyGuestChange([other, edited], {
			type: "update",
			guestId: edited.id,
			details: details({ name: "Rahim Uddin", phone: "01711-000000", design: "red-and-gold" }),
			defaultSeatLimit: 2
		});

		expect(result[0]).toBe(other);
		expect(result[1]).toMatchObject({
			name: "Rahim Uddin",
			phone: "01711-000000",
			designId: "red-and-gold"
		});
	});

	it("should fall back to the event's design when the guest picks it", () => {
		const guest = buildGuestRow({ designId: "red-and-gold" });

		const [result] = applyGuestChange([guest], {
			type: "update",
			guestId: guest.id,
			details: details({ design: "event" }),
			defaultSeatLimit: 2
		});

		expect(result?.designId).toBeNull();
	});

	it.each([
		[undefined, 3, null, 3],
		[5, 3, 5, 5]
	])(
		"should use the right seat limit when the own limit is %s and the default is %s",
		(seatLimit, defaultSeatLimit, override, limit) => {
			const guest = buildGuestRow();

			const [result] = applyGuestChange([guest], {
				type: "update",
				guestId: guest.id,
				details: details({ seatLimit }),
				defaultSeatLimit
			});

			expect(result).toMatchObject({ seatLimitOverride: override, seatLimit: limit });
		}
	);

	it.each([
		[true, 3, 4],
		[false, 4, 4],
		[false, 5, 4]
	])(
		"should set over limit to %s when the seat limit is %s and the party is %s",
		(overLimit, seatLimit, partySize) => {
			const guest = buildGuestRow({ rsvp: { attending: true, partySize } });

			const [result] = applyGuestChange([guest], {
				type: "update",
				guestId: guest.id,
				details: details({ seatLimit }),
				defaultSeatLimit: 2
			});

			expect(result?.overLimit).toBe(overLimit);
		}
	);

	it("should not mark over limit when the guest has not answered", () => {
		const guest = buildGuestRow({ overLimit: false, rsvp: null });

		const [result] = applyGuestChange([guest], {
			type: "update",
			guestId: guest.id,
			details: details({ seatLimit: 1 }),
			defaultSeatLimit: 2
		});

		expect(result?.overLimit).toBe(false);
	});
});
