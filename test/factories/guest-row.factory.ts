import type { GuestRow } from "@/features/guests/utils/guest-row";

// Sample data is invented. Never copy real names or phone numbers into tests.

/** A guest as the host's guest list screen shows one: no phone, default seat limit 2, no RSVP. */
export function buildGuestRow(overrides: Partial<GuestRow> = {}): GuestRow {
	return {
		id: crypto.randomUUID(),
		name: "Rahim Uddin",
		phone: "",
		seatLimit: 2,
		seatLimitOverride: null,
		hasDuplicateName: false,
		opened: false,
		rsvp: null,
		overLimit: false,
		...overrides
	};
}
