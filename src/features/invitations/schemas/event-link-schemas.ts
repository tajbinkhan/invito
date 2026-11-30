import { z } from "zod";

import { maxSeatLimit, phoneSchema } from "@/features/invitations/schemas/event-schemas";
import { guestNameMaxLength } from "@/features/invitations/schemas/guest-schemas";
import {
	type RsvpFormMessages,
	rsvpFormSchema,
	toRsvpAnswer
} from "@/features/invitations/schemas/rsvp-schemas";
import type { EventLinkJoin } from "@/features/invitations/types/event-link";

export type EventLinkJoinFormMessages = RsvpFormMessages & {
	/** No name was typed. */
	name: string;
	/** The name is over guestNameMaxLength characters. */
	nameTooLong: string;
	/** The phone number is not in a shape a guest's phone can have. */
	phone: string;
};

/**
 * The event link's join form for an event with this default seat limit: the
 * visitor's name, an optional phone number ("" for none) and their RSVP. The
 * messages come from the guest page's dictionary, in the event language. The
 * name and phone follow the same rules as a guest the host adds. Map the
 * values with toEventLinkJoin before giving them to the invitation module.
 */
export function eventLinkJoinFormSchema(seatLimit: number, messages: EventLinkJoinFormMessages) {
	const rsvpSchema = rsvpFormSchema(seatLimit, messages);
	return z
		.object({
			name: z.string().trim(),
			phone: z.string().trim(),
			attending: z.enum(["", "yes", "no"]),
			partySize: z.int()
		})
		.superRefine((values, context) => {
			if (values.name === "") {
				context.addIssue({ code: "custom", path: ["name"], message: messages.name });
			} else if (values.name.length > guestNameMaxLength) {
				context.addIssue({ code: "custom", path: ["name"], message: messages.nameTooLong });
			}
			if (!phoneSchema.safeParse(values.phone).success) {
				context.addIssue({ code: "custom", path: ["phone"], message: messages.phone });
			}
			// The answer follows the guest page's RSVP form rules.
			const answer = rsvpSchema.safeParse({
				attending: values.attending,
				partySize: values.partySize
			});
			for (const issue of answer.error?.issues ?? []) {
				context.addIssue({ code: "custom", path: issue.path, message: issue.message });
			}
		});
}

export type EventLinkJoinFormValues = z.infer<ReturnType<typeof eventLinkJoinFormSchema>>;

/**
 * The same schema for the join Server Action. The event's seat limit is not
 * known until the invitation module loads the event, so this allows up to the
 * largest seat limit and the module checks the event's own. Its messages are
 * never shown, because the action answers malformed input with "invalid".
 */
export const eventLinkJoinSchema = eventLinkJoinFormSchema(maxSeatLimit, {
	name: "Enter a name",
	nameTooLong: `Use at most ${guestNameMaxLength} characters`,
	phone: "Enter a valid phone number",
	chooseAnswer: "Choose an answer",
	partySize: `Choose from 1 to ${maxSeatLimit} people`
});

/** The form's values as the invitation module takes them. */
export function toEventLinkJoin(values: EventLinkJoinFormValues): EventLinkJoin {
	return {
		name: values.name,
		phone: values.phone === "" ? null : values.phone,
		answer: toRsvpAnswer({ attending: values.attending, partySize: values.partySize })
	};
}
