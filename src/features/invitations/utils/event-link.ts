import { type SQL, and, eq, sql } from "drizzle-orm";
import type { PgUpdateSetSource } from "drizzle-orm/pg-core";

import { event, guest, rsvp } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import { idSchema } from "@/features/invitations/schemas/id-schema";
import type {
	EventLinkJoin,
	EventLinkState,
	JoinEventLinkResult,
	OpenEventLinkResult
} from "@/features/invitations/types/event-link";
import { buildGuestPageContent } from "@/features/invitations/utils/build-guest-page-content";
import { toHostEvent } from "@/features/invitations/utils/event-mapping";
import { createInvitationCode } from "@/features/invitations/utils/guest-list";
import { invitationCodeSchema } from "@/features/invitations/utils/invitation-page";
import { isLockConflict } from "@/features/invitations/utils/lock-conflict";
import { ownedEvent } from "@/features/invitations/utils/owned-event";
import { fitsSeatLimit, isRsvpClosed } from "@/features/invitations/utils/rsvp-window";

// The event link (ADR 0008) is one link per event that anyone can open. The
// host turns it on, off or resets it here; visitors open it by its code.
// Merged into createInvitations.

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
	 * `viewerHostId` is the signed-in host, or null when signed out. When that
	 * host owns the event, the result is their preview.
	 */
	openEventLink(code: string, viewerHostId: string | null): Promise<OpenEventLinkResult>;
	/**
	 * Adds a visitor to the guest list with their RSVP, in one transaction. The
	 * new guest has the event's seat limit and design, counts as opened from
	 * now and is not sent. The name is never matched against other guests.
	 * Refused when the link would be unavailable, once RSVPs are closed, and
	 * when the party size does not fit the event's default seat limit.
	 * `viewerHostId` is the signed-in host, as for openEventLink; the event's
	 * own host is refused, so a test click on the preview adds no one.
	 */
	joinEventLink(
		code: string,
		join: EventLinkJoin,
		viewerHostId: string | null
	): Promise<JoinEventLinkResult>;
	/**
	 * Whether `invitationCode` is a guest of the event this link opens. False
	 * whenever the link would be unavailable, so an old address after a reset
	 * never matches. The event link page uses it to send a returning visitor
	 * to their own invitation without trusting the code their browser kept.
	 */
	isEventLinkGuest(code: string, invitationCode: string): Promise<boolean>;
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

/**
 * The condition for an event whose link works with this code. The link is on,
 * the code is its current one and the event is published. Null when the code
 * is malformed, so no query runs.
 */
function workingEventLink(code: string): SQL | null {
	if (!invitationCodeSchema.safeParse(code).success) return null;
	return (
		and(
			eq(event.eventLinkCode, code),
			eq(event.eventLinkOn, true),
			eq(event.status, "published")
		) ?? null
	);
}

const unavailable: OpenEventLinkResult = { status: "unavailable" };
const joinUnavailable: JoinEventLinkResult = { status: "unavailable" };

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

		async openEventLink(code, viewerHostId) {
			const working = workingEventLink(code);
			if (!working) return unavailable;
			const row = await db.query.event.findFirst({
				where: working,
				with: { inviters: true }
			});
			if (!row) return unavailable;

			const { inviters, ...eventRow } = row;
			const hostEvent = toHostEvent(eventRow, inviters);
			return {
				status: "available",
				preview: eventRow.hostId === viewerHostId,
				// No code, because the visitor has no invitation yet, so no calendar file.
				page: buildGuestPageContent({
					designId: hostEvent.designId,
					details: hostEvent.details,
					guest: { name: null, seatLimit: eventRow.defaultSeatLimit },
					now: now()
				})
			};
		},

		async joinEventLink(code, join, viewerHostId) {
			const working = workingEventLink(code);
			if (!working) return joinUnavailable;
			try {
				return await db.transaction(async tx => {
					// A share lock on the event, so joiners never wait for each other,
					// and the host can't delete the event or turn the link off
					// halfway through a join.
					await tx.execute(sql`set local lock_timeout = '3s'`);
					const [found] = await tx
						.select({
							id: event.id,
							hostId: event.hostId,
							startsAt: event.startsAt,
							rsvpDeadline: event.rsvpDeadline,
							defaultSeatLimit: event.defaultSeatLimit
						})
						.from(event)
						.where(working)
						.for("share");
					if (!found) return joinUnavailable;
					if (found.hostId === viewerHostId) return { status: "preview" };
					const at = now();
					if (isRsvpClosed(found, at)) return { status: "closed" };
					if (!fitsSeatLimit(join.answer, found.defaultSeatLimit)) {
						return { status: "party-size", seatLimit: found.defaultSeatLimit };
					}

					// No seat limit or design override, so the event's apply.
					const [joined] = await tx
						.insert(guest)
						.values({
							eventId: found.id,
							name: join.name,
							phone: join.phone,
							code: createInvitationCode(),
							openedAt: at,
							joinedVia: "event-link",
							createdAt: at,
							updatedAt: at
						})
						.returning({ id: guest.id, code: guest.code });
					await tx.insert(rsvp).values({
						guestId: joined.id,
						attending: join.answer.attending,
						partySize: join.answer.partySize,
						createdAt: at,
						updatedAt: at
					});
					return { status: "joined", code: joined.code };
				});
			} catch (error) {
				if (isLockConflict(error)) return { status: "busy" };
				throw error;
			}
		},

		async isEventLinkGuest(code, invitationCode) {
			const working = workingEventLink(code);
			if (!working) return false;
			if (!invitationCodeSchema.safeParse(invitationCode).success) return false;
			const [found] = await db
				.select({ id: guest.id })
				.from(guest)
				.innerJoin(event, eq(guest.eventId, event.id))
				.where(and(eq(guest.code, invitationCode), working));
			return found !== undefined;
		}
	};
}
