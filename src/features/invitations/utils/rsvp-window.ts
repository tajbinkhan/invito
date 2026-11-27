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
