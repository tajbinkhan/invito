import { buildEventDetails } from "./event-details.factory";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";
import { buildGuestPageContent } from "@/features/invitations/utils/build-guest-page-content";

// Sample data is invented. Never copy real names or phone numbers into tests.

type GuestPageOverrides = {
	details?: Partial<EventDetails>;
	designId?: DesignId;
	code?: string;
	guestName?: string;
	seatLimit?: number;
};

/** One guest's page: a Bengali walima on 12 December 2026, 13:30 in Dhaka, unless overridden. */
export function buildGuestPage(overrides: GuestPageOverrides = {}): GuestPageContent {
	return buildGuestPageContent({
		code: overrides.code,
		designId: overrides.designId ?? "red-and-gold",
		details: buildEventDetails(overrides.details),
		guest: { name: overrides.guestName ?? "Rahim Uddin", seatLimit: overrides.seatLimit ?? 2 }
	});
}
