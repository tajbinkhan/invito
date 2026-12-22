import type { GuestRow } from "@/features/guests/utils/guest-row";

// Sample data is invented. Never copy real names or phone numbers into tests.

/** A guest as the host's guest list screen shows one, with no phone, default seat limit 2, not sent, no RSVP, added by the host. */
export function buildGuestRow(overrides: Partial<GuestRow> = {}): GuestRow {
	return {
		id: crypto.randomUUID(),
		name: "Rahim Uddin",
		phone: "",
		seatLimit: 2,
		seatLimitOverride: null,
		designId: null,
		hasDuplicateName: false,
		opened: false,
		sent: false,
		reminded: null,
		shareStep: "invite",
		link: "https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv",
		rsvp: null,
		overLimit: false,
		joinedVia: "host",
		...overrides
	};
}
