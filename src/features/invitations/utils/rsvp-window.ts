import type { RsvpAnswer } from "@/features/invitations/schemas/rsvp-schemas";

/**
 * True once guests can no longer give, change or cancel an RSVP: from the
 * RSVP deadline on, or from the start of the event when there is no deadline.
 */
export function isRsvpClosed(
	event: { startsAt: Date; rsvpDeadline: Date | null },
	now: Date
): boolean {
	const closesAt = event.rsvpDeadline ?? event.startsAt;
	return now.getTime() >= closesAt.getTime();
}

/**
 * True when the answer fits the seat limit, which means attending with a party size from
 * 1 to the limit, or not attending with 0. Giving an RSVP checks it against
 * the guest's current seat limit, so after the host lowers it the guest's next
 * answer has to fit; joining by the event link checks it against the event's default.
 */
export function fitsSeatLimit(answer: RsvpAnswer, seatLimit: number): boolean {
	if (!Number.isInteger(answer.partySize)) return false;
	return answer.attending
		? answer.partySize >= 1 && answer.partySize <= seatLimit
		: answer.partySize === 0;
}
