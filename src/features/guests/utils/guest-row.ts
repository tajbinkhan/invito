import type { Guest } from "@/features/invitations/utils/guest-list";
import { invitationLink } from "@/features/sharing/utils/link-preview";

/** The guest fields the host's guest list screen shows and edits. */
export type GuestRow = Pick<
	Guest,
	| "id"
	| "name"
	| "phone"
	| "seatLimit"
	| "seatLimitOverride"
	| "designId"
	| "hasDuplicateName"
	| "overLimit"
	| "joinedVia"
> & {
	/** Whether the guest has opened their invitation (not the host or a preview). */
	opened: boolean;
	/** Whether the host has shared or copied the guest's link. */
	sent: boolean;
	/** The guest's full invitation link, for the share buttons. */
	link: string;
	/** The guest's RSVP, or null when they have not answered. */
	rsvp: { attending: boolean; partySize: number } | null;
};

/** Picks the screen's fields, so nothing else about a guest reaches the browser. */
export function toGuestRow(guest: Guest, appUrl: string): GuestRow {
	return {
		id: guest.id,
		name: guest.name,
		phone: guest.phone,
		seatLimit: guest.seatLimit,
		seatLimitOverride: guest.seatLimitOverride,
		designId: guest.designId,
		hasDuplicateName: guest.hasDuplicateName,
		opened: guest.openedAt !== null,
		sent: guest.sentAt !== null,
		link: invitationLink(appUrl, guest.code),
		rsvp: guest.rsvp ? { attending: guest.rsvp.attending, partySize: guest.rsvp.partySize } : null,
		overLimit: guest.overLimit,
		joinedVia: guest.joinedVia
	};
}
