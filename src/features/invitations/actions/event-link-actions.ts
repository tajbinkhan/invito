"use server";

import { refresh } from "next/cache";

import { requireHost } from "@/features/auth/utils/session";
import type {
	EventLinkActionResult,
	EventLinkState
} from "@/features/invitations/types/event-link";
import { invitations } from "@/features/invitations/utils/app-invitations";

// The host's event link Server Actions (ADR 0008). Each one gets the host
// from the session, checks its input, and calls the invitation module, which
// refuses another host's event.

const eventNotFound: EventLinkActionResult = {
	ok: false,
	message: "This event could not be found."
};

function toResult(link: EventLinkState | null): EventLinkActionResult {
	if (!link) return eventNotFound;
	refresh();
	return { ok: true, link };
}

/** Turns the event link on (true) or off (false). */
export async function setEventLinkAction(
	eventId: unknown,
	on: unknown
): Promise<EventLinkActionResult> {
	const host = await requireHost();
	if (typeof eventId !== "string" || typeof on !== "boolean") return eventNotFound;
	return toResult(
		on
			? await invitations.turnOnEventLink(host.id, eventId)
			: await invitations.turnOffEventLink(host.id, eventId)
	);
}

/** Gives the event link a new address; the old one stops working. */
export async function resetEventLinkAction(eventId: unknown): Promise<EventLinkActionResult> {
	const host = await requireHost();
	if (typeof eventId !== "string") return eventNotFound;
	return toResult(await invitations.resetEventLink(host.id, eventId));
}
