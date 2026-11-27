/** A guest's answer as stored: attending with a party size, or not attending (party size 0). */
export type GuestRsvp = {
	attending: boolean;
	/** People coming, the guest included. Always 0 when not attending. */
	partySize: number;
};

/** What giving, changing or cancelling an RSVP returns. */
export type RsvpResult =
	/** Saved. `rsvp` is the answer now on record, or null after cancelling. */
	| { status: "saved"; rsvp: GuestRsvp | null }
	/** The RSVP deadline (or the start, when there is no deadline) has passed. */
	| { status: "closed" }
	/** The party size is not from 1 to the guest's seat limit. */
	| { status: "party-size"; seatLimit: number }
	/** Unknown code, removed guest, deleted or draft event. */
	| { status: "unavailable" }
	/** The guest's row was locked by another change for too long. Safe to try again. */
	| { status: "busy" };

/** What the RSVP Server Actions return: the module's result, or "invalid" for malformed input. */
export type RsvpActionResult = RsvpResult | { status: "invalid" };
