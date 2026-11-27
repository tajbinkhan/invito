import type { event, inviter } from "@/lib/db/schema";

import { defaultDesignId, designIdSchema } from "@/features/designs/schemas/design-id";
import { honoreesSchema } from "@/features/invitations/schemas/event-schemas";
import type { HostEvent } from "@/features/invitations/utils/invitations";
import { instantToZonedDateTime } from "@/features/invitations/utils/zoned-time";

// Event rows back to the event form's shape. Shared by the host side
// (invitations.ts) and the guest side (invitation-page.ts) of the module.

type EventRow = typeof event.$inferSelect;
type InviterRow = typeof inviter.$inferSelect;

/** An event row and its inviter rows as a HostEvent, with inviters in the host's order. */
export function toHostEvent(row: EventRow, inviterRows: InviterRow[]): HostEvent {
	const start = instantToZonedDateTime(row.startsAt, row.timeZone);
	const deadline = row.rsvpDeadline ? instantToZonedDateTime(row.rsvpDeadline, row.timeZone) : null;
	return {
		id: row.id,
		status: row.status,
		designId: designIdSchema.catch(defaultDesignId).parse(row.designId),
		createdAt: row.createdAt,
		updatedAt: row.updatedAt,
		publishedAt: row.publishedAt,
		details: {
			eventType: row.type,
			language: row.language,
			title: row.title,
			greeting: row.greeting,
			honorees: honoreesSchema.parse(row.honorees),
			date: start.date,
			startTime: start.time,
			timeZone: row.timeZone,
			venueName: row.venueName,
			address: row.address,
			mapsUrl: row.mapsUrl ?? "",
			inviters: [...inviterRows]
				.sort((a, b) => a.position - b.position)
				.map(entry => ({
					name: entry.name,
					relation: entry.relation ?? "",
					phone: entry.phone ?? ""
				})),
			note: row.note ?? "",
			bismillah: row.bismillah,
			bengaliDate: row.bengaliDateOverride ?? "",
			rsvpDeadline: deadline ? `${deadline.date}T${deadline.time}` : "",
			defaultSeatLimit: row.defaultSeatLimit
		}
	};
}
