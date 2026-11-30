import { and, asc, desc, eq } from "drizzle-orm";

import { event, inviter } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { EventType } from "@/features/card-content/types/event-type";
import {
	type DesignId,
	defaultDesignId,
	designIdSchema
} from "@/features/designs/schemas/design-id";
import { type EventDetails, type Inviter } from "@/features/invitations/schemas/event-schemas";
import { idSchema } from "@/features/invitations/schemas/id-schema";
import {
	type EventLinkOperations,
	createEventLinkOperations
} from "@/features/invitations/utils/event-link";
import { toHostEvent } from "@/features/invitations/utils/event-mapping";
import {
	type GuestOperations,
	createGuestOperations
} from "@/features/invitations/utils/guest-list";
import {
	type InvitationPageOperations,
	createInvitationPageOperations
} from "@/features/invitations/utils/invitation-page";
import { ownedEvent } from "@/features/invitations/utils/owned-event";
import { type RsvpOperations, createRsvpOperations } from "@/features/invitations/utils/rsvp";
import {
	type SharingOperations,
	createSharingOperations
} from "@/features/invitations/utils/sharing";
import {
	splitLocalDateTime,
	zonedDateTimeToInstant
} from "@/features/invitations/utils/zoned-time";

// The invitation module: every rule about events, guests (guest-list.ts) and
// later invitations and RSVPs sits behind this interface. Server Actions and route
// handlers validate input with Zod, take the host id from the session
// (requireHost), and call these operations. Every host-side operation takes
// that host id and treats an event the host does not own as missing.

export type EventStatus = "draft" | "published";

/** One of the host's events, with details in the event form's shape. */
export type HostEvent = {
	id: string;
	status: EventStatus;
	designId: DesignId;
	details: EventDetails;
	createdAt: Date;
	updatedAt: Date;
	/** When the host first published the event; null while it is a draft. */
	publishedAt: Date | null;
};

/** What the host's events list shows for each event. */
export type EventSummary = {
	id: string;
	status: EventStatus;
	designId: DesignId;
	eventType: EventType;
	language: EventLanguage;
	title: string;
	startsAt: Date;
	timeZone: string;
	venueName: string;
};

export type Invitations = EventOperations &
	EventLinkOperations &
	GuestOperations &
	InvitationPageOperations &
	RsvpOperations &
	SharingOperations;

type EventOperations = {
	/** Saves a new draft event owned by the host, in the chosen design (the default one if none). */
	createDraftEvent(hostId: string, details: EventDetails, designId?: DesignId): Promise<HostEvent>;
	/** The host's event, or null when it does not exist or another host owns it. */
	getEvent(hostId: string, eventId: string): Promise<HostEvent | null>;
	/** Replaces the event's details and inviters. Null when the host does not own it. */
	updateEvent(hostId: string, eventId: string, details: EventDetails): Promise<HostEvent | null>;
	/** Switches the event to another design. Null when the host does not own it. */
	changeDesign(hostId: string, eventId: string, designId: DesignId): Promise<HostEvent | null>;
	/** The host's own events, newest first. */
	listEvents(hostId: string): Promise<EventSummary[]>;
	/**
	 * Publishes the event, so its invitation links start working. Publishing a
	 * published event changes nothing. Null when the host does not own it.
	 */
	publishEvent(hostId: string, eventId: string): Promise<HostEvent | null>;
	/**
	 * Deletes the event with its inviters, guests and everything hung off the
	 * guests, so every invitation link for it stops working. False when the
	 * host does not own the event (nothing is deleted).
	 */
	deleteEvent(hostId: string, eventId: string): Promise<boolean>;
};

export type InvitationsOptions = {
	/** The clock. Tests pass a fixed one. */
	now?: () => Date;
};

const emptyToNull = (value: string) => (value === "" ? null : value);

function toInstant(date: string, time: string, timeZone: string): Date {
	const instant = zonedDateTimeToInstant(date, time, timeZone);
	if (!instant) {
		throw new Error("Event details must be parsed with eventDetailsSchema before they are stored");
	}
	return instant;
}

// Event details (the form's shape) to the event row's columns.
function toEventColumns(details: EventDetails) {
	const deadline = splitLocalDateTime(details.rsvpDeadline);
	return {
		type: details.eventType,
		language: details.language,
		title: details.title,
		greeting: details.greeting,
		honorees: details.honorees,
		startsAt: toInstant(details.date, details.startTime, details.timeZone),
		timeZone: details.timeZone,
		venueName: details.venueName,
		address: details.address,
		mapsUrl: emptyToNull(details.mapsUrl),
		bengaliDateOverride: emptyToNull(details.bengaliDate),
		note: emptyToNull(details.note),
		bismillah: details.bismillah,
		rsvpDeadline: deadline ? toInstant(deadline.date, deadline.time, details.timeZone) : null,
		defaultSeatLimit: details.defaultSeatLimit
	};
}

function toInviterRows(eventId: string, inviters: Inviter[]) {
	return inviters.map((entry, position) => ({
		eventId,
		name: entry.name,
		relation: emptyToNull(entry.relation),
		phone: emptyToNull(entry.phone),
		position
	}));
}

export function createInvitations(db: Database, options: InvitationsOptions = {}): Invitations {
	const now = options.now ?? (() => new Date());
	return {
		...createEventOperations(db, now),
		...createEventLinkOperations(db, now),
		...createGuestOperations(db),
		...createInvitationPageOperations(db, now),
		...createRsvpOperations(db, now),
		...createSharingOperations(db, now)
	};
}

function createEventOperations(db: Database, now: () => Date): EventOperations {
	async function getEvent(hostId: string, eventId: string): Promise<HostEvent | null> {
		if (!idSchema.safeParse(eventId).success) return null;
		const row = await db.query.event.findFirst({
			where: ownedEvent(hostId, eventId),
			with: { inviters: true }
		});
		return row ? toHostEvent(row, row.inviters) : null;
	}

	return {
		getEvent,

		async createDraftEvent(hostId, details, designId = defaultDesignId) {
			return db.transaction(async tx => {
				const [row] = await tx
					.insert(event)
					.values({ ...toEventColumns(details), hostId, designId })
					.returning();
				const inviterRows = await tx
					.insert(inviter)
					.values(toInviterRows(row.id, details.inviters))
					.returning();
				return toHostEvent(row, inviterRows);
			});
		},

		async updateEvent(hostId, eventId, details) {
			if (!idSchema.safeParse(eventId).success) return null;
			return db.transaction(async tx => {
				const [row] = await tx
					.update(event)
					.set(toEventColumns(details))
					.where(ownedEvent(hostId, eventId))
					.returning();
				if (!row) return null;
				await tx.delete(inviter).where(eq(inviter.eventId, eventId));
				const inviterRows =
					details.inviters.length > 0
						? await tx.insert(inviter).values(toInviterRows(eventId, details.inviters)).returning()
						: [];
				return toHostEvent(row, inviterRows);
			});
		},

		async changeDesign(hostId, eventId, designId) {
			if (!idSchema.safeParse(eventId).success) return null;
			const [row] = await db
				.update(event)
				.set({ designId })
				.where(ownedEvent(hostId, eventId))
				.returning({ id: event.id });
			return row ? getEvent(hostId, row.id) : null;
		},

		async listEvents(hostId) {
			const rows = await db
				.select({
					id: event.id,
					status: event.status,
					designId: event.designId,
					eventType: event.type,
					language: event.language,
					title: event.title,
					startsAt: event.startsAt,
					timeZone: event.timeZone,
					venueName: event.venueName
				})
				.from(event)
				.where(eq(event.hostId, hostId))
				.orderBy(desc(event.createdAt), asc(event.id));
			return rows.map(row => ({
				...row,
				designId: designIdSchema.catch(defaultDesignId).parse(row.designId)
			}));
		},

		async publishEvent(hostId, eventId) {
			if (!idSchema.safeParse(eventId).success) return null;
			await db
				.update(event)
				.set({ status: "published", publishedAt: now() })
				.where(and(ownedEvent(hostId, eventId), eq(event.status, "draft")));
			return getEvent(hostId, eventId);
		},

		async deleteEvent(hostId, eventId) {
			if (!idSchema.safeParse(eventId).success) return false;
			// Guests and inviters go with the event (on delete cascade).
			const deleted = await db
				.delete(event)
				.where(ownedEvent(hostId, eventId))
				.returning({ id: event.id });
			return deleted.length > 0;
		}
	};
}
