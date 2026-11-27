import type { Guest } from "@/features/invitations/utils/guest-list";

/** The guest fields the host's guest list screen shows and edits. */
export type GuestRow = Pick<
	Guest,
	"id" | "name" | "phone" | "seatLimit" | "seatLimitOverride" | "hasDuplicateName" | "overLimit"
> & {
	/** Whether the guest has opened their invitation (not the host or a preview). */
	opened: boolean;
	/** The guest's RSVP, or null when they have not answered. */
	rsvp: { attending: boolean; partySize: number } | null;
};

/** Picks the screen's fields, so nothing else about a guest reaches the browser. */
export function toGuestRow(guest: Guest): GuestRow {
	return {
		id: guest.id,
		name: guest.name,
		phone: guest.phone,
		seatLimit: guest.seatLimit,
		seatLimitOverride: guest.seatLimitOverride,
		hasDuplicateName: guest.hasDuplicateName,
		opened: guest.openedAt !== null,
		rsvp: guest.rsvp ? { attending: guest.rsvp.attending, partySize: guest.rsvp.partySize } : null,
		overLimit: guest.overLimit
	};
}
