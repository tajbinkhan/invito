import type { RsvpAnswer } from "@/features/invitations/schemas/rsvp-schemas";
import type { ActionFailure } from "@/features/invitations/types/action-failure";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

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

/**
 * What opening the event link returns. It fits wherever an OpenInvitationResult
 * goes, so the link preview and its picture read it the same way.
 */
export type OpenEventLinkResult =
	/**
	 * `preview` is true when the viewer is the event's own host. The page then shows
	 * the preview banner and the RSVP can't be sent.
	 */
	| { status: "available"; page: GuestPageContent; preview: boolean }
	/** The link is off or was reset, or the event is a draft or gone. */
	| { status: "unavailable" };

/** A visitor joining the guest list through the event link, with their RSVP. */
export type EventLinkJoin = {
	name: string;
	/** Null when the visitor gave no phone number. */
	phone: string | null;
	answer: RsvpAnswer;
};

/** What joining through the event link returns. */
export type JoinEventLinkResult =
	/** The visitor is a guest now. `code` is their own invitation's code. */
	| { status: "joined"; code: string }
	/** The RSVP deadline (or the start, when there is no deadline) has passed. */
	| { status: "closed" }
	/** The party size is not from 1 to the event's default seat limit. */
	| { status: "party-size"; seatLimit: number }
	/** The link is off or was reset, or the event is a draft or gone. */
	| { status: "unavailable" }
	/** The viewer is the event's own host, who sees a preview and is never added as a guest. */
	| { status: "preview" }
	/** The event's row was locked by another change for too long. Safe to try again. */
	| { status: "busy" };

/** What the join Server Action returns. It is the module's result, or "invalid" for malformed input. */
export type JoinEventLinkActionResult = JoinEventLinkResult | { status: "invalid" };
