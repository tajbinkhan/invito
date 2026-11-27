import { and, eq, inArray, isNull } from "drizzle-orm";
import { z } from "zod";

import { event, guest } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import { defaultShareTemplate } from "@/features/sharing/utils/share-message";

// The sharing side of the invitation module, for the host: the event's share
// message and recording that a guest's invitation was sent. Merged into
// createInvitations. Another host's event or guest counts as missing.

/** What the host needs to share an event's invitations. */
export type ShareSettings = {
	eventTitle: string;
	language: EventLanguage;
	/** The host's own message, or the default one in the event language. */
	template: string;
	/** True while the host has not written their own message. */
	isDefault: boolean;
};

export type SharingOperations = {
	/** The event's share message. Null when the host does not own the event. */
	getShareSettings(hostId: string, eventId: string): Promise<ShareSettings | null>;
	/**
	 * Saves the host's share message for the event; null goes back to the
	 * default. Null when the host does not own the event.
	 */
	saveShareMessage(
		hostId: string,
		eventId: string,
		template: string | null
	): Promise<ShareSettings | null>;
	/**
	 * Records that the host sent the guest's invitation, the first time only.
	 * Returns when it was first sent, or null when the host does not own the guest.
	 */
	markSent(hostId: string, guestId: string): Promise<Date | null>;
};

const idSchema = z.uuid();

type ShareColumns = { title: string; language: EventLanguage; shareMessage: string | null };

function toShareSettings(row: ShareColumns): ShareSettings {
	return {
		eventTitle: row.title,
		language: row.language,
		template: row.shareMessage ?? defaultShareTemplate(row.language),
		isDefault: row.shareMessage === null
	};
}

const shareColumns = {
	title: event.title,
	language: event.language,
	shareMessage: event.shareMessage
};

export function createSharingOperations(db: Database, now: () => Date): SharingOperations {
	const ownedEvent = (hostId: string, eventId: string) =>
		and(eq(event.id, eventId), eq(event.hostId, hostId));

	// Guests whose event the host owns.
	const ownedGuest = (hostId: string, guestId: string) =>
		and(
			eq(guest.id, guestId),
			inArray(
				guest.eventId,
				db.select({ id: event.id }).from(event).where(eq(event.hostId, hostId))
			)
		);

	return {
		async getShareSettings(hostId, eventId) {
			if (!idSchema.safeParse(eventId).success) return null;
			const [row] = await db.select(shareColumns).from(event).where(ownedEvent(hostId, eventId));
			return row ? toShareSettings(row) : null;
		},

		async saveShareMessage(hostId, eventId, template) {
			if (!idSchema.safeParse(eventId).success) return null;
			const [row] = await db
				.update(event)
				.set({ shareMessage: template })
				.where(ownedEvent(hostId, eventId))
				.returning(shareColumns);
			return row ? toShareSettings(row) : null;
		},

		async markSent(hostId, guestId) {
			if (!idSchema.safeParse(guestId).success) return null;
			const [recorded] = await db
				.update(guest)
				.set({ sentAt: now() })
				.where(and(ownedGuest(hostId, guestId), isNull(guest.sentAt)))
				.returning({ sentAt: guest.sentAt });
			if (recorded) return recorded.sentAt;
			const [existing] = await db
				.select({ sentAt: guest.sentAt })
				.from(guest)
				.where(ownedGuest(hostId, guestId));
			return existing?.sentAt ?? null;
		}
	};
}
