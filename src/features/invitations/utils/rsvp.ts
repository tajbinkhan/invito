import { eq } from "drizzle-orm";

import { event, guest, rsvp } from "@/lib/db/schema";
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

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

// The guest behind a code while their invitation works, or null. Locks the
// guest and event rows until the transaction ends, so the host can't lower
// the seat limit, unpublish, remove the guest or delete the event between
// these checks and the write: those changes wait, and a guest removed first
// is simply not found.
async function lockGuest(tx: Transaction, code: string) {
	const [row] = await tx
		.select({
			id: guest.id,
			seatLimitOverride: guest.seatLimitOverride,
			status: event.status,
			defaultSeatLimit: event.defaultSeatLimit,
			startsAt: event.startsAt,
			rsvpDeadline: event.rsvpDeadline
		})
		.from(guest)
		.innerJoin(event, eq(event.id, guest.eventId))
		.where(eq(guest.code, code))
		.for("update");
	return row && row.status === "published" ? row : null;
}

export function createRsvpOperations(db: Database, now: () => Date): RsvpOperations {
	return {
		async submitRsvp(code, answer) {
			if (!invitationCodeSchema.safeParse(code).success) return unavailable;
			return db.transaction(async tx => {
				const found = await lockGuest(tx, code);
				if (!found) return unavailable;
				const at = now();
				if (isRsvpClosed(found, at)) return closed;
				const seatLimit = found.seatLimitOverride ?? found.defaultSeatLimit;
				if (!fitsSeatLimit(answer, seatLimit)) return { status: "party-size", seatLimit };

				const values = { attending: answer.attending, partySize: answer.partySize, updatedAt: at };
				await tx
					.insert(rsvp)
					.values({ guestId: found.id, createdAt: at, ...values })
					.onConflictDoUpdate({ target: rsvp.guestId, set: values });
				return {
					status: "saved",
					rsvp: { attending: answer.attending, partySize: answer.partySize }
				};
			});
		},

		async cancelRsvp(code) {
			if (!invitationCodeSchema.safeParse(code).success) return unavailable;
			return db.transaction(async tx => {
				const found = await lockGuest(tx, code);
				if (!found) return unavailable;
				if (isRsvpClosed(found, now())) return closed;
				await tx.delete(rsvp).where(eq(rsvp.guestId, found.id));
				return { status: "saved", rsvp: null };
			});
		}
	};
}
