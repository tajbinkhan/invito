import { isRsvpClosed } from "@/features/invitations/utils/rsvp-window";

/**
 * What the guest list's WhatsApp button does next for a guest: send the
 * invitation, send it again, or remind a guest who has not answered.
 */
export type ShareStep = "invite" | "resend" | "remind" | "remind-again";

/** Whether this step sends the reminder rather than the invitation. */
export function isReminder(step: ShareStep): boolean {
	return step === "remind" || step === "remind-again";
}

/** How long a sent invitation waits for an answer before the host can send a reminder. */
export const reminderDelayMs = 24 * 60 * 60 * 1000;

type ShareStepGuest = { sentAt: Date | null; remindedAt: Date | null; rsvp: object | null };

/**
 * The step for this guest. A reminder is due once the invitation was sent a
 * day ago and the guest has not answered, for as long as they still can.
 */
export function shareStep(
	guest: ShareStepGuest,
	event: { startsAt: Date; rsvpDeadline: Date | null },
	now: Date
): ShareStep {
	if (guest.sentAt === null) return "invite";
	if (guest.rsvp !== null || isRsvpClosed(event, now)) return "resend";
	if (guest.remindedAt !== null) return "remind-again";
	return now.getTime() - guest.sentAt.getTime() >= reminderDelayMs ? "remind" : "resend";
}
