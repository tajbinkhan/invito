import { eq } from "drizzle-orm";

import { guest, rsvp } from "@/lib/db/schema";
import type { Database } from "@/lib/db/types";

import type { RsvpAnswer } from "@/features/invitations/schemas/rsvp-schemas";
import type { RsvpResult } from "@/features/invitations/types/rsvp";
import { invitationCodeSchema } from "@/features/invitations/utils/invitation-page";
import { isRsvpClosed } from "@/features/invitations/utils/rsvp-window";

// RSVPs, the guest side of the invitation module: a guest gives, changes or
// cancels their answer with their invitation code. Merged into
// createInvitations. Each guest has at most one RSVP; cancelling deletes it.

export type RsvpOperations = {
	/**
	 * Gives or changes the guest's answer. Attending needs a party size from 1
	 * to the guest's current seat limit; not attending is a party size of 0.
	 * Refused once RSVPs are closed.
	 */
	submitRsvp(code: string, answer: RsvpAnswer): Promise<RsvpResult>;
	/** Removes the guest's answer, so they have not answered. Refused once RSVPs are closed. */
	cancelRsvp(code: string): Promise<RsvpResult>;
};

const unavailable: RsvpResult = { status: "unavailable" };
const closed: RsvpResult = { status: "closed" };

// Checked against the guest's current seat limit on every change, so after
// the host lowers it the guest's next answer has to fit.
function fitsSeatLimit(answer: RsvpAnswer, seatLimit: number): boolean {
	if (!Number.isInteger(answer.partySize)) return false;
	return answer.attending
		? answer.partySize >= 1 && answer.partySize <= seatLimit
		: answer.partySize === 0;
}

export function createRsvpOperations(db: Database, now: () => Date): RsvpOperations {
	// The guest behind a code while their invitation works, or null.
	async function findGuest(code: string) {
		if (!invitationCodeSchema.safeParse(code).success) return null;
		const row = await db.query.guest.findFirst({
			where: eq(guest.code, code),
			columns: { id: true, seatLimitOverride: true },
			with: {
				event: {
					columns: { status: true, defaultSeatLimit: true, startsAt: true, rsvpDeadline: true }
				}
			}
		});
		return row && row.event.status === "published" ? row : null;
	}

	return {
		async submitRsvp(code, answer) {
			const found = await findGuest(code);
			if (!found) return unavailable;
			const at = now();
			if (isRsvpClosed(found.event, at)) return closed;
			const seatLimit = found.seatLimitOverride ?? found.event.defaultSeatLimit;
			if (!fitsSeatLimit(answer, seatLimit)) return { status: "party-size", seatLimit };

			const values = { attending: answer.attending, partySize: answer.partySize, updatedAt: at };
			await db
				.insert(rsvp)
				.values({ guestId: found.id, createdAt: at, ...values })
				.onConflictDoUpdate({ target: rsvp.guestId, set: values });
			return {
				status: "saved",
				rsvp: { attending: answer.attending, partySize: answer.partySize }
			};
		},

		async cancelRsvp(code) {
			const found = await findGuest(code);
			if (!found) return unavailable;
			if (isRsvpClosed(found.event, now())) return closed;
			await db.delete(rsvp).where(eq(rsvp.guestId, found.id));
			return { status: "saved", rsvp: null };
		}
	};
}
