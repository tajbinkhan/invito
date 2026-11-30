import type { ActionFailure } from "@/features/invitations/types/action-failure";

/** What the host's event link panel shows (ADR 0008). */
export type EventLinkState = {
	/** Whether the link works (while the event is published). */
	on: boolean;
	/** The link's code, or null until the host first turns it on. Kept while it is off. */
	code: string | null;
	/** The link works only for a published event; a draft's link waits for publishing. */
	published: boolean;
};

export type EventLinkActionResult = { ok: true; link: EventLinkState } | ActionFailure;
