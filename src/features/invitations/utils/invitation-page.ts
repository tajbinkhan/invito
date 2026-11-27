import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { z } from "zod";

import { event, guest } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import type { OpenInvitationResult } from "@/features/invitations/types/guest-page-content";
import { buildGuestPageContent } from "@/features/invitations/utils/build-guest-page-content";
import { toHostEvent } from "@/features/invitations/utils/event-mapping";

// The guest side of the invitation module: everything a guest does with their
// invitation code (ADR 0002). Merged into createInvitations. An invitation
// works only while its event is published and its guest exists; otherwise it
// is "unavailable", whatever the reason, so a code tells nobody anything.

export type InvitationPageOperations = {
	/** The guest page for an invitation code, or unavailable. */
	openInvitation(code: string): Promise<OpenInvitationResult>;
	/**
	 * Records that the guest opened their invitation, the first time only.
	 * Nothing is recorded when the viewer is the event's host, or while the
	 * invitation is unavailable. True when this call recorded it.
	 */
	recordOpened(code: string, viewerHostId: string | null): Promise<boolean>;
};

/** 16 random bytes in base64url (createInvitationCode): exactly 22 characters. */
export const invitationCodeSchema = z.string().regex(/^[A-Za-z0-9_-]{22}$/);

const unavailable: OpenInvitationResult = { status: "unavailable" };

export function createInvitationPageOperations(
	db: Database,
	now: () => Date
): InvitationPageOperations {
	return {
		async openInvitation(code) {
			if (!invitationCodeSchema.safeParse(code).success) return unavailable;
			const row = await db.query.guest.findFirst({
				where: eq(guest.code, code),
				with: { event: { with: { inviters: true } }, rsvp: true }
			});
			if (!row || row.event.status !== "published") return unavailable;

			const { inviters, ...eventRow } = row.event;
			const hostEvent = toHostEvent(eventRow, inviters);
			return {
				status: "available",
				page: buildGuestPageContent({
					designId: hostEvent.designId,
					details: hostEvent.details,
					guest: {
						name: row.name,
						seatLimit: row.seatLimitOverride ?? eventRow.defaultSeatLimit,
						rsvp: row.rsvp ? { attending: row.rsvp.attending, partySize: row.rsvp.partySize } : null
					},
					now: now()
				})
			};
		},

		async recordOpened(code, viewerHostId) {
			if (!invitationCodeSchema.safeParse(code).success) return false;
			const openableEvents = db
				.select({ id: event.id })
				.from(event)
				.where(
					viewerHostId === null
						? eq(event.status, "published")
						: and(eq(event.status, "published"), ne(event.hostId, viewerHostId))
				);
			const updated = await db
				.update(guest)
				.set({ openedAt: now() })
				.where(
					and(eq(guest.code, code), isNull(guest.openedAt), inArray(guest.eventId, openableEvents))
				)
				.returning({ id: guest.id });
			return updated.length > 0;
		}
	};
}
