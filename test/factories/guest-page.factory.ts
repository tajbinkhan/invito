import { buildEventDetails } from "./event-details.factory";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";
import type { GuestRsvp } from "@/features/invitations/types/rsvp";
import { buildGuestPageContent } from "@/features/invitations/utils/build-guest-page-content";

// Sample data is invented. Never copy real names or phone numbers into tests.

type GuestPageOverrides = {
	details?: Partial<EventDetails>;
	designId?: DesignId;
	code?: string;
	/** Null for an event link visitor, greeted without a name. */
	guestName?: string | null;
	seatLimit?: number;
	rsvp?: GuestRsvp | null;
	rsvpClosed?: boolean;
};

/**
 * One guest's page: a Bengali walima on 12 December 2026, 13:30 in Dhaka, with
 * no RSVP yet and RSVPs open, unless overridden.
 */
export function buildGuestPage(overrides: GuestPageOverrides = {}): GuestPageContent {
	const page = buildGuestPageContent({
		code: overrides.code,
		designId: overrides.designId ?? "red-and-gold",
		details: buildEventDetails(overrides.details),
		guest: {
			name: overrides.guestName === undefined ? "Rahim Uddin" : overrides.guestName,
			seatLimit: overrides.seatLimit ?? 2,
			rsvp: overrides.rsvp ?? null
		}
	});
	return { ...page, rsvpClosed: overrides.rsvpClosed ?? false };
}
