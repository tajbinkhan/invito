import type { Guest } from "@/features/invitations/utils/guest-list";
import { invitationLink } from "@/features/sharing/utils/link-preview";
import { type ShareStep, shareStep } from "@/features/sharing/utils/share-step";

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
	/** The day the host last sent this guest a reminder ("8 Dec"), or null when they never did. */
	reminded: string | null;
	/** What the WhatsApp button does next for this guest. */
	shareStep: ShareStep;
	/** The guest's full invitation link, for the share buttons. */
	link: string;
	/** The guest's RSVP, or null when they have not answered. */
	rsvp: { attending: boolean; partySize: number } | null;
};

/** The guest's event and the current time, which decide when a reminder is due. */
export type GuestRowContext = {
	appUrl: string;
	event: { startsAt: Date; rsvpDeadline: Date | null; timeZone: string };
	now: Date;
};

/** "8 Dec", in the event's time zone. */
function shortDate(instant: Date, timeZone: string): string {
	return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone }).format(
		instant
	);
}

/** Picks the screen's fields, so nothing else about a guest reaches the browser. */
export function toGuestRow(guest: Guest, { appUrl, event, now }: GuestRowContext): GuestRow {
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
		reminded: guest.remindedAt ? shortDate(guest.remindedAt, event.timeZone) : null,
		shareStep: shareStep(guest, event, now),
		link: invitationLink(appUrl, guest.code),
		rsvp: guest.rsvp ? { attending: guest.rsvp.attending, partySize: guest.rsvp.partySize } : null,
		overLimit: guest.overLimit,
		joinedVia: guest.joinedVia
	};
}
