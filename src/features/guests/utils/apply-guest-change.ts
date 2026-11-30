import type { GuestRow } from "@/features/guests/utils/guest-row";
import {
	type GuestDetailsValues,
	toGuestDesignId
} from "@/features/invitations/schemas/guest-schemas";

/** A change the host made that the server has not confirmed yet. */
export type GuestChange =
	| { type: "remove"; guestId: string }
	| {
			type: "update";
			guestId: string;
			details: GuestDetailsValues;
			/** The event's seat limit, used when the guest has no limit of their own. */
			defaultSeatLimit: number;
	  };

/**
 * The guest list as it will look once the server saves the change, so the
 * screen can show it straight away. The refreshed list from the server
 * replaces this result, including fields it does not recompute, such as
 * "Same name".
 */
export function applyGuestChange(guests: GuestRow[], change: GuestChange): GuestRow[] {
	if (change.type === "remove") {
		return guests.filter(guest => guest.id !== change.guestId);
	}
	const { details, defaultSeatLimit } = change;
	return guests.map(guest => {
		if (guest.id !== change.guestId) return guest;
		const seatLimitOverride = details.seatLimit ?? null;
		const seatLimit = seatLimitOverride ?? defaultSeatLimit;
		return {
			...guest,
			name: details.name,
			phone: details.phone,
			seatLimitOverride,
			seatLimit,
			designId: toGuestDesignId(details.design),
			// Matches the server: a party larger than the seat limit is over it.
			overLimit: guest.rsvp !== null && guest.rsvp.partySize > seatLimit
		};
	});
}
