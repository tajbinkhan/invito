import { z } from "zod";

import { eventLanguages } from "@/features/card-content/types/event-language";
import { coupleEventTypes, eventTypes } from "@/features/card-content/types/event-type";
import { parseIsoDate } from "@/features/card-content/utils/iso-date";
import { isLocalTime, isTimeZone, splitLocalDateTime } from "@/features/invitations/utils/zoned-time";

// The event form's schema. The same schema validates the form in the browser
// and the Server Actions, and the invitation module stores its output.
// Optional text fields use "" for empty, so form values and stored details
// have one shape.

export const titleMaxLength = 120;
export const greetingMaxLength = 600;
export const noteMaxLength = 400;
export const maxInviters = 6;
export const maxSeatLimit = 50;

const tooLong = (max: number) => `Use at most ${max} characters`;

const requiredText = (message: string, max: number) =>
	z.string().trim().min(1, message).max(max, tooLong(max));

const optionalText = (max: number) => z.string().trim().max(max, tooLong(max));

function isWebUrl(value: string): boolean {
	try {
		const url = new URL(value);
		return url.protocol === "https:" || url.protocol === "http:";
	} catch {
		return false;
	}
}

const coupleHonoreesSchema = z.object({
	type: z.enum(coupleEventTypes),
	groom: z.object({
		name: requiredText("Enter the groom's name", 100),
		parents: optionalText(200)
	}),
	bride: z.object({
		name: requiredText("Enter the bride's name", 100),
		parents: optionalText(200)
	})
});

const anniversaryHonoreesSchema = z.object({
	type: z.literal("anniversary"),
	partnerOne: requiredText("Enter the first name", 100),
	partnerTwo: requiredText("Enter the second name", 100),
	years: z
		.number({ error: "Enter the number of years" })
		.int("Use a whole number")
		.min(1, "Use at least 1 year")
		.max(100, "Use at most 100 years")
});

const birthdayHonoreesSchema = z.object({
	type: z.literal("birthday"),
	name: requiredText("Enter the name", 100),
	age: z
		.number({ error: "Enter the age as a number" })
		.int("Use a whole number")
		.min(1, "Use at least 1")
		.max(150, "Use at most 150")
		.optional()
});

const otherHonoreesSchema = z.object({ type: z.literal("other") });

/** Who the event celebrates. The shape depends on the event type. */
export const honoreesSchema = z.discriminatedUnion("type", [
	coupleHonoreesSchema,
	anniversaryHonoreesSchema,
	birthdayHonoreesSchema,
	otherHonoreesSchema
]);

/** An optional phone number as typed, "" for none. Inviters and guests share it. */
export const phoneSchema = z
	.string()
	.trim()
	.max(20, tooLong(20))
	.refine(value => value === "" || /^\+?[\d\s-]{6,}$/.test(value), "Enter a valid phone number");

export const inviterSchema = z.object({
	name: requiredText("Enter the inviter's name", 100),
	relation: optionalText(100),
	phone: phoneSchema
});

export const eventDetailsSchema = z
	.object({
		eventType: z.enum(eventTypes),
		language: z.enum(eventLanguages),
		title: requiredText("Enter a title", titleMaxLength),
		greeting: requiredText("Enter a greeting", greetingMaxLength),
		honorees: honoreesSchema,
		date: z.string().refine(value => parseIsoDate(value) !== null, "Pick the date"),
		startTime: z.string().refine(isLocalTime, "Pick the start time"),
		timeZone: z.string().refine(isTimeZone, "Pick a time zone"),
		venueName: requiredText("Enter the venue name", 120),
		address: requiredText("Enter the address", 300),
		mapsUrl: z
			.string()
			.trim()
			.max(500, tooLong(500))
			.refine(value => value === "" || isWebUrl(value), "Enter a full link starting with https://"),
		inviters: z
			.array(inviterSchema)
			.min(1, "Add at least one inviter")
			.max(maxInviters, `Add at most ${maxInviters} inviters`),
		note: optionalText(noteMaxLength),
		bismillah: z.boolean(),
		bengaliDate: optionalText(60),
		rsvpDeadline: z
			.string()
			.refine(
				value => value === "" || splitLocalDateTime(value) !== null,
				"Pick a date and time, or leave it empty"
			),
		defaultSeatLimit: z
			.number({ error: "Enter a seat limit" })
			.int("Use a whole number")
			.min(1, "Allow at least 1 seat")
			.max(maxSeatLimit, `Use at most ${maxSeatLimit} seats`)
	})
	.superRefine((details, ctx) => {
		if (details.honorees.type !== details.eventType) {
			ctx.addIssue({
				code: "custom",
				path: ["honorees"],
				message: "The honorees do not match the event type"
			});
		}
		// Both values are wall-clock times in the event's time zone, so they
		// compare as strings.
		if (details.rsvpDeadline && details.rsvpDeadline >= `${details.date}T${details.startTime}`) {
			ctx.addIssue({
				code: "custom",
				path: ["rsvpDeadline"],
				message: "Set the deadline before the event starts"
			});
		}
	});

export type Honorees = z.infer<typeof honoreesSchema>;
export type Inviter = z.infer<typeof inviterSchema>;
/** Parsed event details, as the form edits them and the invitation module stores them. */
export type EventDetails = z.output<typeof eventDetailsSchema>;
/** Event details before validation: the event form's values. */
export type EventDetailsInput = z.input<typeof eventDetailsSchema>;
