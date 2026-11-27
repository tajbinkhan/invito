import type { NewGuest } from "@/features/invitations/schemas/guest-schemas";

// Sample data is invented. Never copy real names or phone numbers into tests.

/** A valid guest as the host adds one: a name and no phone number unless overridden. */
export function buildNewGuest(overrides: Partial<NewGuest> = {}): NewGuest {
	return { name: "Rahim Uddin", phone: "", ...overrides };
}

/** `count` guests with distinct names ("Guest 1", "Guest 2", ...). */
export function buildNewGuests(count: number): NewGuest[] {
	return Array.from({ length: count }, (_, index) => buildNewGuest({ name: `Guest ${index + 1}` }));
}
