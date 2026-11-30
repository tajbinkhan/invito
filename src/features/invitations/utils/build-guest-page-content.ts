import { localizeDigits } from "@/features/card-content/utils/format";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";
import type { GuestRsvp } from "@/features/invitations/types/rsvp";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";
import { isRsvpClosed } from "@/features/invitations/utils/rsvp-window";
import {
	splitLocalDateTime,
	zonedDateTimeToInstant
} from "@/features/invitations/utils/zoned-time";

export type GuestPageInput = {
	/** The guest's invitation code. Leave out for a preview, which has no calendar file. */
	code?: string;
	designId: DesignId;
	details: EventDetails;
	/**
	 * `rsvp` is the guest's answer on record; leave it out for a preview's
	 * sample guest. `name` is null for an event link visitor.
	 */
	guest: { name: string | null; seatLimit: number; rsvp?: GuestRsvp | null };
	/** The time the page is built, for whether RSVPs are closed. Left out, they are open. */
	now?: Date;
};

const bengaliDigits = "০১২৩৪৫৬৭৮৯";

// "+880 1700-000000" (or Bengali digits) to "tel:+8801700000000".
function telHref(phone: string): string {
	const ascii = phone.replace(/[০-৯]/g, digit => String(bengaliDigits.indexOf(digit)));
	const digits = ascii.replace(/[^\d+]/g, "");
	return /\d/.test(digits) ? `tel:${digits}` : "";
}

function mapsSearchUrl(venueName: string, address: string): string {
	const query = [venueName.trim(), address.trim()].filter(Boolean).join(", ");
	return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function instantOrThrow(date: string, time: string, timeZone: string): Date {
	const instant = zonedDateTimeToInstant(date, time, timeZone);
	if (!instant) throw new Error("A saved event always has a valid start");
	return instant;
}

/** The guest page for one guest of an event, from the event's saved details. */
export function buildGuestPageContent({
	code,
	designId,
	details,
	guest,
	now
}: GuestPageInput): GuestPageContent {
	const deadline = splitLocalDateTime(details.rsvpDeadline);
	const startsAt = instantOrThrow(details.date, details.startTime, details.timeZone);
	const rsvpDeadline = deadline
		? instantOrThrow(deadline.date, deadline.time, details.timeZone)
		: null;
	return {
		language: details.language,
		designId,
		guestName: guest.name,
		seatLimit: guest.seatLimit,
		startsAt,
		timeZone: details.timeZone,
		rsvpDeadline,
		rsvp: guest.rsvp ?? null,
		rsvpClosed: now ? isRsvpClosed({ startsAt, rsvpDeadline }, now) : false,
		calendarUrl: code ? `/i/${code}/calendar.ics` : null,
		mapsUrl: details.mapsUrl.trim() || mapsSearchUrl(details.venueName, details.address),
		card: buildCardContent(details),
		inviters: details.inviters
			.filter(entry => entry.name.trim() !== "")
			.map(entry => ({
				name: entry.name.trim(),
				relation: entry.relation.trim(),
				phone: localizeDigits(entry.phone.trim(), details.language),
				phoneHref: telHref(entry.phone)
			}))
	};
}
