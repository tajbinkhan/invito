"use client";

import { useState } from "react";

import type { EventLinkJoinAction, RsvpActions } from "@/features/guest-page/types/rsvp-actions";
import type { EventLinkJoinFormValues } from "@/features/invitations/schemas/event-link-schemas";
import type { RsvpAnswer } from "@/features/invitations/schemas/rsvp-schemas";
import type { JoinEventLinkActionResult } from "@/features/invitations/types/event-link";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";
import type { GuestRsvp, RsvpActionResult } from "@/features/invitations/types/rsvp";

export type RsvpState = {
	/** The answer on record, or null when the guest has not answered. */
	rsvp: GuestRsvp | null;
	closed: boolean;
	seatLimit: number;
};

export type UseRsvp = RsvpState & {
	/** False in a preview, or with no actions: nothing can be sent. */
	canSend: boolean;
	submit: (answer: RsvpAnswer) => Promise<RsvpActionResult>;
	cancel: () => Promise<RsvpActionResult>;
	/** False in a preview, or with no join action, so no visitor can join. */
	canJoin: boolean;
	/** Adds an event link visitor to the guest list with their RSVP. */
	join: (values: EventLinkJoinFormValues) => Promise<JoinEventLinkActionResult>;
};

const notSent = { status: "invalid" } as const;

/**
 * The guest's RSVP on the page: starts from what the server rendered, and
 * follows each answer the server gives back (saved, closed, or a new seat
 * limit after the host lowered it). On the event link, `joinAction` takes the
 * visitor's first answer instead, and the page moves to their invitation.
 */
export function useRsvp(
	page: GuestPageContent,
	actions: RsvpActions | null,
	joinAction: EventLinkJoinAction | null = null
): UseRsvp {
	const [state, setState] = useState<RsvpState>({
		rsvp: page.rsvp,
		closed: page.rsvpClosed,
		seatLimit: page.seatLimit
	});

	function follow(result: RsvpActionResult): RsvpActionResult {
		if (result.status === "saved") setState(current => ({ ...current, rsvp: result.rsvp }));
		if (result.status === "closed") setState(current => ({ ...current, closed: true }));
		if (result.status === "party-size") {
			setState(current => ({ ...current, seatLimit: result.seatLimit }));
		}
		return result;
	}

	return {
		...state,
		canSend: actions !== null,
		async submit(answer) {
			return actions ? follow(await actions.submit(answer)) : notSent;
		},
		async cancel() {
			return actions ? follow(await actions.cancel()) : notSent;
		},
		canJoin: joinAction !== null,
		async join(values) {
			if (!joinAction) return notSent;
			const result = await joinAction(values);
			if (result.status === "closed") setState(current => ({ ...current, closed: true }));
			if (result.status === "party-size") {
				setState(current => ({ ...current, seatLimit: result.seatLimit }));
			}
			return result;
		}
	};
}
