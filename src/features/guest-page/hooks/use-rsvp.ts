"use client";

import { useState } from "react";

import type { RsvpActions } from "@/features/guest-page/types/rsvp-actions";
import type { RsvpAnswer } from "@/features/invitations/schemas/rsvp-schemas";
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
};

const notSent: RsvpActionResult = { status: "invalid" };

/**
 * The guest's RSVP on the page: starts from what the server rendered, and
 * follows each answer the server gives back (saved, closed, or a new seat
 * limit after the host lowered it).
 */
export function useRsvp(page: GuestPageContent, actions: RsvpActions | null): UseRsvp {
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
		}
	};
}
