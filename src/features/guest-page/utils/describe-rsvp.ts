import type { EventLanguage } from "@/features/card-content/types/event-language";
import {
	formatEventDate,
	formatEventTime,
	formatNumber
} from "@/features/card-content/utils/format";
import type { RsvpText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestRsvp } from "@/features/invitations/types/rsvp";

/** "Coming, 2 people" or "Not coming", in the event language. */
export function describeRsvp(rsvp: GuestRsvp, text: RsvpText, language: EventLanguage): string {
	return rsvp.attending
		? text.coming(formatNumber(rsvp.partySize, language), rsvp.partySize)
		: text.notComing;
}

/** The closed panel's answer: "✓ ২ জন" or "✕ আসছেন না". */
export function rsvpChip(rsvp: GuestRsvp, text: RsvpText, language: EventLanguage): string {
	return rsvp.attending
		? text.chipComing(formatNumber(rsvp.partySize, language), rsvp.partySize)
		: text.chipNotComing;
}

/** "Please answer by Thursday, 10 December 2026, 9:00 PM.", in the event's time zone. */
export function describeDeadline(
	deadline: Date,
	timeZone: string,
	text: RsvpText,
	language: EventLanguage
): string {
	const date = formatEventDate(deadline, timeZone, language);
	const time = formatEventTime(deadline, timeZone, language);
	return text.answerBy(`${date}, ${time}`);
}
