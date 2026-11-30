import type { CardContent } from "@/features/card-content/types/card-content";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { GuestRsvp } from "@/features/invitations/types/rsvp";

export type GuestPageInviter = {
	name: string;
	relation: string;
	/** Shown on the page, in the event language's digits. "" when there is no phone. */
	phone: string;
	/** A tel: link with plain digits, or "" when there is no phone. */
	phoneHref: string;
};

/**
 * Everything one guest's page shows. openInvitation builds it for a real
 * guest; the host's preview builds it for a sample guest; openEventLink
 * builds it for a visitor nobody has named yet.
 */
export type GuestPageContent = {
	language: EventLanguage;
	designId: DesignId;
	/** Null on the event link, whose greeting names no one (ADR 0008). */
	guestName: string | null;
	/** How many people the guest may bring, themselves included. */
	seatLimit: number;
	/** The event's start as an instant. The countdown counts down to it. */
	startsAt: Date;
	timeZone: string;
	rsvpDeadline: Date | null;
	/** The guest's answer on record, or null when they have not answered (always null in a preview). */
	rsvp: GuestRsvp | null;
	/** True once the RSVP deadline, or the start when there is no deadline, has passed. */
	rsvpClosed: boolean;
	/** The host's Google Maps link, or a Maps search for the venue and address. */
	mapsUrl: string;
	/** The guest's calendar file, or null on the host's preview. */
	calendarUrl: string | null;
	/** The card, which also carries the date, time, Bengali date and venue lines. */
	card: CardContent;
	inviters: GuestPageInviter[];
};

export type OpenInvitationResult =
	| { status: "available"; page: GuestPageContent }
	/** Unknown code, removed guest, deleted event or draft event: the page says the same for all. */
	| { status: "unavailable" };
