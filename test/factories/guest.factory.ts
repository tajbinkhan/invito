import type { NewGuest } from "@/features/invitations/schemas/guest-schemas";
import type { Guest } from "@/features/invitations/utils/guest-list";

// Sample data is invented. Never copy real names or phone numbers into tests.

/** A valid guest as the host adds one: a name and no phone number unless overridden. */
export function buildNewGuest(overrides: Partial<NewGuest> = {}): NewGuest {
	return { name: "Rahim Uddin", phone: "", ...overrides };
}

/** A guest as the invitation module returns one: added by the host, not sent, no RSVP. */
export function buildGuest(overrides: Partial<Guest> = {}): Guest {
	return {
		id: crypto.randomUUID(),
		eventId: crypto.randomUUID(),
		name: "Rahim Uddin",
		phone: "",
		seatLimitOverride: null,
		seatLimit: 2,
		designId: null,
		code: "AbCdEfGhIjKlMnOpQrStUv",
		sentAt: null,
		remindedAt: null,
		openedAt: null,
		joinedVia: "host",
		hasDuplicateName: false,
		rsvp: null,
		overLimit: false,
		...overrides
	};
}

/** `count` guests with distinct names ("Guest 1", "Guest 2", ...). */
export function buildNewGuests(count: number): NewGuest[] {
	return Array.from({ length: count }, (_, index) => buildNewGuest({ name: `Guest ${index + 1}` }));
}
