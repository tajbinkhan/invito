import type { EventLanguage } from "@/features/card-content/types/event-language";
import { formatNumber } from "@/features/card-content/utils/format";
import type { RsvpText } from "@/features/guest-page/utils/guest-page-text";
import type { JoinEventLinkActionResult } from "@/features/invitations/types/event-link";

/** What the event link's join form does with the server's answer. */
export type JoinOutcome =
	/** Move to the visitor's own invitation. */
	| { kind: "open"; code: string }
	/** Show the message on the party size, which must fit `seatLimit`. */
	| { kind: "party-size"; seatLimit: number; message: string }
	/** Show the message under the form. */
	| { kind: "error"; message: string }
	/** Nothing on the form. RSVPs closed, and the RSVP tab shows the closed panel. */
	| { kind: "none" };

/** Turns the join Server Action's result into what the join form shows, in the event language. */
export function joinOutcome(
	result: JoinEventLinkActionResult,
	text: RsvpText,
	language: EventLanguage
): JoinOutcome {
	switch (result.status) {
		case "joined":
			return { kind: "open", code: result.code };
		case "party-size":
			return {
				kind: "party-size",
				seatLimit: result.seatLimit,
				message: text.partySizeError(formatNumber(result.seatLimit, language))
			};
		case "unavailable":
			return { kind: "error", message: text.unavailable };
		// The event's own host signed in after the page loaded. The server
		// refuses them, as the preview would have.
		case "preview":
			return { kind: "error", message: text.previewOff };
		case "invalid":
		case "busy":
			return { kind: "error", message: text.failed };
		case "closed":
			return { kind: "none" };
	}
}
