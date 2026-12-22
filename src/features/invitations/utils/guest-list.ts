import { and, asc, eq, inArray } from "drizzle-orm";
import { randomBytes } from "node:crypto";

import { event, guest, rsvp } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import { designs } from "@/features/designs/components/designs";
import {
	type DesignId,
	defaultDesignId,
	designIdSchema
} from "@/features/designs/schemas/design-id";
import type { NewGuest } from "@/features/invitations/schemas/guest-schemas";
import { idSchema } from "@/features/invitations/schemas/id-schema";
import { ownedEvent } from "@/features/invitations/utils/owned-event";

// The guest side of the invitation module, for the host. Merged into
// createInvitations; callers use the Invitations interface. Every operation
// takes the host id from the session and treats another host's event or guest
// as missing.

/** How a guest reached the guest list, added by the host or joined through the event link. */
export type GuestJoinedVia = (typeof guest.$inferSelect)["joinedVia"];

/** One guest on an event's guest list. */
export type Guest = {
	id: string;
	eventId: string;
	name: string;
	/** "" when the guest has no phone number. */
	phone: string;
	/** The guest's own seat limit, or null when the event's default applies. */
	seatLimitOverride: number | null;
	/** The seat limit that applies: the override if set, otherwise the event default. */
	seatLimit: number;
	/** The guest's own card design, or null when the event's design applies. */
	designId: DesignId | null;
	/** 22 characters of base64url; the guest's invitation link is /i/{code}. */
	code: string;
	sentAt: Date | null;
	/** The last time the host sent this guest a reminder, or null when they never did. */
	remindedAt: Date | null;
	openedAt: Date | null;
	/** "host" when the host added the guest, "event-link" when they joined through the event link. */
	joinedVia: GuestJoinedVia;
	/** True when another guest of the event has the same name. */
	hasDuplicateName: boolean;
	/** The guest's RSVP, or null when they have not answered. */
	rsvp: { attending: boolean; partySize: number; updatedAt: Date } | null;
	/**
	 * True when the RSVP's party size is over the guest's current seat limit,
	 * which happens when the host lowers the limit after the guest answered.
	 */
	overLimit: boolean;
};

/** Counts over the whole guest list. */
export type GuestListTotals = {
	/** Guests attending, and the people coming with their party sizes added up. */
	attending: { guests: number; people: number };
	notAttending: number;
	noAnswer: number;
};

/** One guest as a row of the exported guest list. */
export type GuestExportRow = {
	name: string;
	/** "" when the guest has no phone number. */
	phone: string;
	sent: boolean;
	reminded: boolean;
	opened: boolean;
	rsvp: "Coming" | "Not coming" | "No answer";
	/** People coming (0 when not coming); null until the guest answers. */
	partySize: number | null;
	/** The seat limit that applies to the guest. */
	seatLimit: number;
	/** The name of the card design the guest sees. */
	design: string;
	joinedVia: GuestJoinedVia;
};

export type GuestExport = {
	eventTitle: string;
	/** In the order the host added the guests. */
	rows: GuestExportRow[];
};

export type GuestList = {
	eventId: string;
	defaultSeatLimit: number;
	/** The event's design, which every guest without their own design sees. */
	eventDesignId: DesignId;
	startsAt: Date;
	timeZone: string;
	/** Null when RSVPs close at the start of the event. */
	rsvpDeadline: Date | null;
	/** In the order the host added them. */
	guests: Guest[];
	totals: GuestListTotals;
};

/** What adding guests returns: the new guests and the names that now repeat. */
export type AddGuestsResult = {
	guests: Guest[];
	/** Names of new guests that another guest of the event also has, once each. */
	duplicateNames: string[];
};

/** A guest's editable details. A null seat limit or design means the event's applies. */
export type GuestChanges = {
	name: string;
	phone: string;
	seatLimit: number | null;
	/** Left out: the guest keeps the design they have. */
	designId?: DesignId | null;
};

export type GuestOperations = {
	/**
	 * Adds one guest, with their own design or null for the event's. Null when
	 * the host does not own the event.
	 */
	addGuest(
		hostId: string,
		eventId: string,
		guest: NewGuest,
		designId?: DesignId | null
	): Promise<AddGuestsResult | null>;
	/**
	 * Adds many guests at once (a pasted list), in order, all with one design
	 * (null: the event's). Repeated names are added and reported.
	 */
	addGuests(
		hostId: string,
		eventId: string,
		guests: NewGuest[],
		designId?: DesignId | null
	): Promise<AddGuestsResult | null>;
	/**
	 * Changes a guest's name, phone, seat limit and design. Null when the host
	 * does not own the guest.
	 */
	updateGuest(hostId: string, guestId: string, changes: GuestChanges): Promise<Guest | null>;
	/** Removes the guest and their invitation. False when the host does not own the guest. */
	removeGuest(hostId: string, guestId: string): Promise<boolean>;
	/** The event's guest list. Null when the host does not own the event. */
	listGuests(hostId: string, eventId: string): Promise<GuestList | null>;
	/** The event's guests as rows for a CSV file. Null when the host does not own the event. */
	exportGuests(hostId: string, eventId: string): Promise<GuestExport | null>;
};

type GuestRow = typeof guest.$inferSelect;
type RsvpRow = typeof rsvp.$inferSelect;

/** A stored guest design, or null when there is none or it is no longer a design. */
function storedDesignId(value: string | null): DesignId | null {
	const parsed = designIdSchema.safeParse(value);
	return parsed.success ? parsed.data : null;
}

/** 16 random bytes in base64url: 22 characters that can't be guessed (ADR 0002). */
export function createInvitationCode(): string {
	return randomBytes(16).toString("base64url");
}

/** Names compare without case and extra spaces, so "Rahim  uddin" repeats "Rahim Uddin". */
function nameKey(name: string): string {
	return name.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
}

function countNames(rows: Pick<GuestRow, "name">[]): Map<string, number> {
	const counts = new Map<string, number>();
	for (const row of rows) {
		const key = nameKey(row.name);
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	return counts;
}

function toGuest(
	row: GuestRow,
	rsvpRow: RsvpRow | null,
	defaultSeatLimit: number,
	nameCounts: Map<string, number>
): Guest {
	const seatLimit = row.seatLimitOverride ?? defaultSeatLimit;
	return {
		id: row.id,
		eventId: row.eventId,
		name: row.name,
		phone: row.phone ?? "",
		seatLimitOverride: row.seatLimitOverride,
		seatLimit,
		designId: storedDesignId(row.designId),
		code: row.code,
		sentAt: row.sentAt,
		remindedAt: row.remindedAt,
		openedAt: row.openedAt,
		joinedVia: row.joinedVia,
		hasDuplicateName: (nameCounts.get(nameKey(row.name)) ?? 0) > 1,
		rsvp: rsvpRow
			? { attending: rsvpRow.attending, partySize: rsvpRow.partySize, updatedAt: rsvpRow.updatedAt }
			: null,
		overLimit: rsvpRow !== null && rsvpRow.partySize > seatLimit
	};
}

function toExportRow(entry: Guest, eventDesignId: DesignId): GuestExportRow {
	return {
		name: entry.name,
		phone: entry.phone,
		sent: entry.sentAt !== null,
		reminded: entry.remindedAt !== null,
		opened: entry.openedAt !== null,
		rsvp: !entry.rsvp ? "No answer" : entry.rsvp.attending ? "Coming" : "Not coming",
		partySize: entry.rsvp ? entry.rsvp.partySize : null,
		seatLimit: entry.seatLimit,
		design: designs[entry.designId ?? eventDesignId].name,
		joinedVia: entry.joinedVia
	};
}

function totalsOf(guests: Guest[]): GuestListTotals {
	const totals: GuestListTotals = {
		attending: { guests: 0, people: 0 },
		notAttending: 0,
		noAnswer: 0
	};
	for (const entry of guests) {
		if (!entry.rsvp) {
			totals.noAnswer += 1;
		} else if (!entry.rsvp.attending) {
			totals.notAttending += 1;
		} else {
			totals.attending.guests += 1;
			totals.attending.people += entry.rsvp.partySize;
		}
	}
	return totals;
}

export function createGuestOperations(db: Database): GuestOperations {
	async function findOwnedEvent(hostId: string, eventId: string) {
		if (!idSchema.safeParse(eventId).success) return null;
		const [row] = await db
			.select({
				id: event.id,
				title: event.title,
				defaultSeatLimit: event.defaultSeatLimit,
				designId: event.designId,
				startsAt: event.startsAt,
				timeZone: event.timeZone,
				rsvpDeadline: event.rsvpDeadline
			})
			.from(event)
			.where(ownedEvent(hostId, eventId));
		return row ?? null;
	}

	async function guestRows(eventId: string): Promise<{ guest: GuestRow; rsvp: RsvpRow | null }[]> {
		return db
			.select()
			.from(guest)
			.leftJoin(rsvp, eq(rsvp.guestId, guest.id))
			.where(eq(guest.eventId, eventId))
			.orderBy(asc(guest.listOrder));
	}

	async function addGuests(
		hostId: string,
		eventId: string,
		newGuests: NewGuest[],
		designId: DesignId | null = null
	): Promise<AddGuestsResult | null> {
		const owned = await findOwnedEvent(hostId, eventId);
		if (!owned) return null;
		if (newGuests.length === 0) return { guests: [], duplicateNames: [] };

		const inserted = await db
			.insert(guest)
			.values(
				newGuests.map(entry => ({
					eventId,
					name: entry.name,
					phone: entry.phone === "" ? null : entry.phone,
					designId,
					code: createInvitationCode()
				}))
			)
			.returning();
		inserted.sort((a, b) => a.listOrder - b.listOrder);

		const nameCounts = countNames((await guestRows(eventId)).map(row => row.guest));
		const guests = inserted.map(row => toGuest(row, null, owned.defaultSeatLimit, nameCounts));
		const duplicateNames = new Map<string, string>();
		for (const entry of guests) {
			const key = nameKey(entry.name);
			if (entry.hasDuplicateName && !duplicateNames.has(key)) duplicateNames.set(key, entry.name);
		}
		return { guests, duplicateNames: [...duplicateNames.values()] };
	}

	async function loadGuestList(hostId: string, eventId: string) {
		const owned = await findOwnedEvent(hostId, eventId);
		if (!owned) return null;
		const rows = await guestRows(eventId);
		const nameCounts = countNames(rows.map(row => row.guest));
		const guests = rows.map(row =>
			toGuest(row.guest, row.rsvp, owned.defaultSeatLimit, nameCounts)
		);
		const list: GuestList = {
			eventId,
			defaultSeatLimit: owned.defaultSeatLimit,
			eventDesignId: designIdSchema.catch(defaultDesignId).parse(owned.designId),
			startsAt: owned.startsAt,
			timeZone: owned.timeZone,
			rsvpDeadline: owned.rsvpDeadline,
			guests,
			totals: totalsOf(guests)
		};
		return { list, eventTitle: owned.title };
	}

	async function listGuests(hostId: string, eventId: string): Promise<GuestList | null> {
		return (await loadGuestList(hostId, eventId))?.list ?? null;
	}

	// Guests whose event the host owns, as a subquery for guest-id operations.
	const hostEventIds = (hostId: string) =>
		db.select({ id: event.id }).from(event).where(eq(event.hostId, hostId));

	return {
		addGuests,

		async exportGuests(hostId, eventId) {
			const loaded = await loadGuestList(hostId, eventId);
			if (!loaded) return null;
			const { guests, eventDesignId } = loaded.list;
			return {
				eventTitle: loaded.eventTitle,
				rows: guests.map(entry => toExportRow(entry, eventDesignId))
			};
		},

		async addGuest(hostId, eventId, newGuest, designId) {
			return addGuests(hostId, eventId, [newGuest], designId);
		},

		async updateGuest(hostId, guestId, changes) {
			if (!idSchema.safeParse(guestId).success) return null;
			const [row] = await db
				.update(guest)
				.set({
					name: changes.name,
					phone: changes.phone === "" ? null : changes.phone,
					seatLimitOverride: changes.seatLimit,
					designId: changes.designId
				})
				.where(and(eq(guest.id, guestId), inArray(guest.eventId, hostEventIds(hostId))))
				.returning();
			if (!row) return null;
			const list = await listGuests(hostId, row.eventId);
			return list?.guests.find(entry => entry.id === row.id) ?? null;
		},

		async removeGuest(hostId, guestId) {
			if (!idSchema.safeParse(guestId).success) return false;
			const removed = await db
				.delete(guest)
				.where(and(eq(guest.id, guestId), inArray(guest.eventId, hostEventIds(hostId))))
				.returning({ id: guest.id });
			return removed.length > 0;
		},

		listGuests
	};
}
