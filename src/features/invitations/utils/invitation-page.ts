import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { z } from "zod";

import { event, guest } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import { type DesignId, designIdSchema } from "@/features/designs/schemas/design-id";
import { idSchema } from "@/features/invitations/schemas/id-schema";
import type {
	GuestPageContent,
	OpenInvitationResult
} from "@/features/invitations/types/guest-page-content";
import { buildGuestPageContent } from "@/features/invitations/utils/build-guest-page-content";
import { toHostEvent } from "@/features/invitations/utils/event-mapping";
import { ownedEvent } from "@/features/invitations/utils/owned-event";

// The guest side of the invitation module: everything a guest does with their
// invitation code (ADR 0002). Merged into createInvitations. An invitation
// works only while its event is published and its guest exists; otherwise it
// is "unavailable", whatever the reason, so a code tells nobody anything.

export type InvitationPageOperations = {
	/** The guest page for an invitation code, or unavailable. */
	openInvitation(code: string): Promise<OpenInvitationResult>;
	/**
	 * The guest page as the host's own event would show it to a sample guest,
	 * for a draft or a published event, in the given design (a design some
	 * guests have) or the event's. It touches no guest, so nothing is
	 * recorded. Null when the host does not own the event.
	 */
	previewInvitation(
		hostId: string,
		eventId: string,
		designId?: DesignId
	): Promise<GuestPageContent | null>;
	/**
	 * Records that the guest opened their invitation, the first time only.
	 * Nothing is recorded when the viewer is the event's host, or while the
	 * invitation is unavailable. True when this call recorded it.
	 */
	recordOpened(code: string, viewerHostId: string | null): Promise<boolean>;
};

/** 16 random bytes in base64url (createInvitationCode): exactly 22 characters. */
export const invitationCodeSchema = z.string().regex(/^[A-Za-z0-9_-]{22}$/);

/** The made-up guest the host's preview greets, in the event's language. */
const sampleGuestNames = { bn: "রহিম উদ্দিন", en: "Guest Name" } as const;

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
			// The guest's own design, or the event's when they have none (or it
			// is no longer a design).
			const guestDesign = designIdSchema.safeParse(row.designId);
			return {
				status: "available",
				page: buildGuestPageContent({
					code,
					designId: guestDesign.success ? guestDesign.data : hostEvent.designId,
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

		async previewInvitation(hostId, eventId, designId) {
			if (!idSchema.safeParse(eventId).success) return null;
			const row = await db.query.event.findFirst({
				where: ownedEvent(hostId, eventId),
				with: { inviters: true }
			});
			if (!row) return null;

			const { inviters, ...eventRow } = row;
			const hostEvent = toHostEvent(eventRow, inviters);
			return buildGuestPageContent({
				designId: designId ?? hostEvent.designId,
				details: hostEvent.details,
				guest: {
					name: sampleGuestNames[hostEvent.details.language],
					seatLimit: eventRow.defaultSeatLimit
				}
			});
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
