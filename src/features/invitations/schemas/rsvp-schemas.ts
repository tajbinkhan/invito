import { z } from "zod";

import { maxSeatLimit } from "@/features/invitations/schemas/event-schemas";

/**
 * A guest's RSVP as the server takes it: attending with a party size of at
 * least 1, or not attending with 0. The guest's own seat limit is checked by
 * the invitation module, which knows it.
 */
export const rsvpAnswerSchema = z.discriminatedUnion("attending", [
	z.object({ attending: z.literal(true), partySize: z.int().min(1).max(maxSeatLimit) }),
	z.object({ attending: z.literal(false), partySize: z.literal(0) })
]);

export type RsvpAnswer = z.infer<typeof rsvpAnswerSchema>;

export type RsvpFormMessages = {
	/** No answer was picked. */
	chooseAnswer: string;
	/** The party size is not from 1 to the seat limit. */
	partySize: string;
};

/**
 * The guest page's RSVP form for a guest with this seat limit. `attending` is
 * "" until the guest picks an answer. The messages come from the guest page's
 * dictionary, in the event language. Map the values to an RsvpAnswer with
 * toRsvpAnswer before sending them.
 */
export function rsvpFormSchema(seatLimit: number, messages: RsvpFormMessages) {
	return z
		.object({
			attending: z.enum(["", "yes", "no"]),
			partySize: z.int()
		})
		.superRefine((values, context) => {
			if (values.attending === "") {
				context.addIssue({ code: "custom", path: ["attending"], message: messages.chooseAnswer });
			}
			if (values.attending === "yes" && (values.partySize < 1 || values.partySize > seatLimit)) {
				context.addIssue({ code: "custom", path: ["partySize"], message: messages.partySize });
			}
		});
}

export type RsvpFormValues = z.infer<ReturnType<typeof rsvpFormSchema>>;

/** The form's values as the answer the server takes. */
export function toRsvpAnswer(values: RsvpFormValues): RsvpAnswer {
	return values.attending === "yes"
		? { attending: true, partySize: values.partySize }
		: { attending: false, partySize: 0 };
}
