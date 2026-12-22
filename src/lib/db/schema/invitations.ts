import { relations, sql } from "drizzle-orm";
import {
	boolean,
	check,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid
} from "drizzle-orm/pg-core";

// Relative imports: drizzle-kit loads this file without the "@/" alias.
import { eventLanguages } from "../../../features/card-content/types/event-language";
import { eventTypes } from "../../../features/card-content/types/event-type";
import { user } from "./auth";

// Events, their inviters, their guests and the guests' RSVPs. Read and write them only through
// the invitation module (src/features/invitations/utils/invitations.ts), which
// checks that the host owns the event.

export const eventTypeEnum = pgEnum("event_type", eventTypes);

export const eventLanguageEnum = pgEnum("event_language", eventLanguages);

export const eventStatusEnum = pgEnum("event_status", ["draft", "published"]);

// How a guest came to be on the guest list. The host added them, or they
// joined through the event link (ADR 0008).
export const guestJoinedViaEnum = pgEnum("guest_joined_via", ["host", "event-link"]);

export const event = pgTable(
	"event",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		hostId: text("host_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		type: eventTypeEnum("type").notNull(),
		language: eventLanguageEnum("language").notNull(),
		// A design id from src/features/designs/schemas/design-id.ts. Text, not an
		// enum, so adding a design needs no migration.
		designId: text("design_id").notNull(),
		status: eventStatusEnum("status").notNull().default("draft"),
		title: text("title").notNull(),
		greeting: text("greeting").notNull(),
		// Shape depends on the event type; the invitation module parses it with
		// the honorees Zod schema on every read.
		honorees: jsonb("honorees").$type<unknown>().notNull(),
		startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
		timeZone: text("time_zone").notNull(),
		venueName: text("venue_name").notNull(),
		address: text("address").notNull(),
		mapsUrl: text("maps_url"),
		bengaliDateOverride: text("bengali_date_override"),
		note: text("note"),
		bismillah: boolean("bismillah").notNull(),
		rsvpDeadline: timestamp("rsvp_deadline", { withTimezone: true }),
		defaultSeatLimit: integer("default_seat_limit").notNull(),
		// When the host first published the event. Null while it is a draft.
		publishedAt: timestamp("published_at", { withTimezone: true }),
		// The host's share message template ({guest}, {event}, {link}). Null:
		// the default message in the event language.
		shareMessage: text("share_message"),
		// The host's reminder template, with the same placeholders. Null: the
		// default reminder in the event language.
		reminderMessage: text("reminder_message"),
		// The event link's code, 16 random bytes in base64url like a guest's
		// code (ADR 0008). Null until the host first turns the event link on.
		eventLinkCode: text("event_link_code").unique(),
		// Turning the event link off keeps its code, so turning it on again
		// brings the same address back.
		eventLinkOn: boolean("event_link_on").notNull().default(false),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	table => [index("event_host_id_idx").on(table.hostId)]
);

export const inviter = pgTable(
	"inviter",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		eventId: uuid("event_id")
			.notNull()
			.references(() => event.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		relation: text("relation"),
		phone: text("phone"),
		position: integer("position").notNull()
	},
	table => [index("inviter_event_id_idx").on(table.eventId)]
);

export const guest = pgTable(
	"guest",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		eventId: uuid("event_id")
			.notNull()
			.references(() => event.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		phone: text("phone"),
		// Null: the event's default seat limit applies.
		seatLimitOverride: integer("seat_limit_override"),
		// The guest's own card design, a design id like event.design_id. Null:
		// the event's design applies.
		designId: text("design_id"),
		// 16 random bytes in base64url (22 characters), the guest's only
		// credential (ADR 0002).
		code: text("code").notNull().unique(),
		// Keeps the order guests were added in, including within one paste.
		listOrder: integer("list_order").generatedAlwaysAsIdentity().notNull(),
		sentAt: timestamp("sent_at", { withTimezone: true }),
		// The last time the host sent this guest a reminder. Null: never.
		remindedAt: timestamp("reminded_at", { withTimezone: true }),
		openedAt: timestamp("opened_at", { withTimezone: true }),
		// Defaults to "host", so guests added before the event link existed stay "host".
		joinedVia: guestJoinedViaEnum("joined_via").notNull().default("host"),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	table => [index("guest_event_id_idx").on(table.eventId)]
);

// A guest's RSVP: at most one per guest (the guest id is the key). Cancelling
// deletes the row, so "no answer" is no row. Attending needs a party size of
// at least 1; not attending is always 0. The seat limit is checked by the
// invitation module, not here, because lowering a limit keeps the RSVP.
export const rsvp = pgTable(
	"rsvp",
	{
		guestId: uuid("guest_id")
			.primaryKey()
			.references(() => guest.id, { onDelete: "cascade" }),
		attending: boolean("attending").notNull(),
		partySize: integer("party_size").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull()
	},
	table => [
		check(
			"rsvp_party_size_check",
			sql`(${table.attending} and ${table.partySize} >= 1) or (not ${table.attending} and ${table.partySize} = 0)`
		)
	]
);

export const eventRelations = relations(event, ({ one, many }) => ({
	host: one(user, { fields: [event.hostId], references: [user.id] }),
	inviters: many(inviter),
	guests: many(guest)
}));

export const inviterRelations = relations(inviter, ({ one }) => ({
	event: one(event, { fields: [inviter.eventId], references: [event.id] })
}));

export const guestRelations = relations(guest, ({ one }) => ({
	event: one(event, { fields: [guest.eventId], references: [event.id] }),
	rsvp: one(rsvp)
}));

export const rsvpRelations = relations(rsvp, ({ one }) => ({
	guest: one(guest, { fields: [rsvp.guestId], references: [guest.id] })
}));
