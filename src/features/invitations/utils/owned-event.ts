import { and, eq } from "drizzle-orm";

import { event } from "@/lib/db/schema";

/** Matches the event only when this host owns it. Another host's event counts as missing. */
export function ownedEvent(hostId: string, eventId: string) {
	return and(eq(event.id, eventId), eq(event.hostId, hostId));
}
