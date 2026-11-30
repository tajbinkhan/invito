import { and, eq, sql } from "drizzle-orm";
import type { PgUpdateSetSource } from "drizzle-orm/pg-core";

import { event } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import { idSchema } from "@/features/invitations/schemas/id-schema";
import type { OpenInvitationResult } from "@/features/invitations/types/guest-page-content";
import { buildGuestPageContent } from "@/features/invitations/utils/build-guest-page-content";
import { toHostEvent } from "@/features/invitations/utils/event-mapping";
import { createInvitationCode } from "@/features/invitations/utils/guest-list";
import { invitationCodeSchema } from "@/features/invitations/utils/invitation-page";
import { ownedEvent } from "@/features/invitations/utils/owned-event";

// The event link (ADR 0008): one link per event that anyone can open. The
// host turns it on, off or resets it here; visitors open it by its code.
// Merged into createInvitations.

/** What the host's event link panel shows. */
export type EventLinkState = {
	/** Whether the link works (while the event is published). */
	on: boolean;
	/** The link's code, or null until the host first turns it on. Kept while it is off. */
	code: string | null;
	/** The link works only for a published event; a draft's link waits for publishing. */
	published: boolean;
};

export type EventLinkOperations = {
	/** The event link's state, or null when the host does not own the event. */
	getEventLink(hostId: string, eventId: string): Promise<EventLinkState | null>;
	/**
	 * Turns the event link on. The first time, it creates the link's code;
	 * after that, the same address comes back. Null when the host does not own the event.
	 */
	turnOnEventLink(hostId: string, eventId: string): Promise<EventLinkState | null>;
	/** Turns the event link off and keeps its code. Null when the host does not own the event. */
	turnOffEventLink(hostId: string, eventId: string): Promise<EventLinkState | null>;
	/**
	 * Replaces the code, so the old address stops working, and leaves the link
	 * on or off as it was. Null when the host does not own the event.
	 */
	resetEventLink(hostId: string, eventId: string): Promise<EventLinkState | null>;
	/**
	 * The event's page for a visitor, with a greeting that names no one. Unavailable
	 * when the link is off, the code was reset, or the event is a draft or gone.
	 */
	openEventLink(code: string): Promise<OpenInvitationResult>;
};

const stateColumns = {
	on: event.eventLinkOn,
	code: event.eventLinkCode,
	status: event.status
};

type StateRow = { on: boolean; code: string | null; status: "draft" | "published" };

function toState(row: StateRow): EventLinkState {
	return { on: row.on, code: row.code, published: row.status === "published" };
}

const unavailable: OpenInvitationResult = { status: "unavailable" };

export function createEventLinkOperations(db: Database, now: () => Date): EventLinkOperations {
	async function update(
		hostId: string,
		eventId: string,
		values: PgUpdateSetSource<typeof event>
	): Promise<EventLinkState | null> {
		if (!idSchema.safeParse(eventId).success) return null;
		const [row] = await db
			.update(event)
			.set(values)
			.where(ownedEvent(hostId, eventId))
			.returning(stateColumns);
		return row ? toState(row) : null;
	}

	return {
		async getEventLink(hostId, eventId) {
			if (!idSchema.safeParse(eventId).success) return null;
			const [row] = await db.select(stateColumns).from(event).where(ownedEvent(hostId, eventId));
			return row ? toState(row) : null;
		},

		turnOnEventLink(hostId, eventId) {
			// coalesce keeps an existing code, so turning the link on again
			// brings back the address the host already shared.
			return update(hostId, eventId, {
				eventLinkOn: true,
				eventLinkCode: sql`coalesce(${event.eventLinkCode}, ${createInvitationCode()})`
			});
		},

		turnOffEventLink(hostId, eventId) {
			return update(hostId, eventId, { eventLinkOn: false });
		},

		resetEventLink(hostId, eventId) {
			return update(hostId, eventId, { eventLinkCode: createInvitationCode() });
		},

		async openEventLink(code) {
			if (!invitationCodeSchema.safeParse(code).success) return unavailable;
			const row = await db.query.event.findFirst({
				where: and(
					eq(event.eventLinkCode, code),
					eq(event.eventLinkOn, true),
					eq(event.status, "published")
				),
				with: { inviters: true }
			});
			if (!row) return unavailable;

			const { inviters, ...eventRow } = row;
			const hostEvent = toHostEvent(eventRow, inviters);
			return {
				status: "available",
				// No code: the visitor has no invitation yet, so no calendar file.
				page: buildGuestPageContent({
					designId: hostEvent.designId,
					details: hostEvent.details,
					guest: { name: null, seatLimit: eventRow.defaultSeatLimit },
					now: now()
				})
			};
		}
	};
}
