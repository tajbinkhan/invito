"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";

import { getCurrentHost, requireHost } from "@/features/auth/utils/session";
import {
	eventLinkJoinSchema,
	toEventLinkJoin
} from "@/features/invitations/schemas/event-link-schemas";
import type {
	EventLinkActionResult,
	EventLinkState,
	JoinEventLinkActionResult
} from "@/features/invitations/types/event-link";
import { invitations } from "@/features/invitations/utils/app-invitations";
import {
	eventLinkCookieName,
	eventLinkCookieOptions
} from "@/features/invitations/utils/event-link-cookie";

// The event link's Server Actions (ADR 0008). The host's actions get the host
// from the session, check their input, and call the invitation module, which
// refuses another host's event. Joining needs no session: the event link's
// code is the only credential, as an invitation code is for a guest.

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

/**
 * Adds a visitor to the guest list with their RSVP. The values are checked
 * with the join form's own schema; the invitation module checks the event's
 * seat limit and refuses once RSVPs are closed. The browser moves to the
 * returned code's invitation. A cookie remembers that code, so opening the
 * event link again goes straight to it.
 */
export async function joinEventLinkAction(
	code: unknown,
	values: unknown
): Promise<JoinEventLinkActionResult> {
	const parsed = eventLinkJoinSchema.safeParse(values);
	if (typeof code !== "string" || !parsed.success) return { status: "invalid" };
	// The viewer comes from the session, never from the client, so the
	// event's own host is refused however the request was sent.
	const viewer = await getCurrentHost();
	const result = await invitations.joinEventLink(
		code,
		toEventLinkJoin(parsed.data),
		viewer?.id ?? null
	);
	if (result.status === "joined") {
		(await cookies()).set(eventLinkCookieName, result.code, eventLinkCookieOptions(code));
	}
	return result;
}
