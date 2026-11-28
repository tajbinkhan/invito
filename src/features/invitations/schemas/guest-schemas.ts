import { z } from "zod";

import { type DesignId, designIdSchema } from "@/features/designs/schemas/design-id";
import { maxSeatLimit, phoneSchema } from "@/features/invitations/schemas/event-schemas";
import { parseGuestList } from "@/features/invitations/utils/parse-guest-list";

// Guest forms' schemas. The same schema validates the form in the browser and
// the Server Action, and the invitation module stores its output.

export const guestNameMaxLength = 100;
export const maxPastedGuests = 300;
export const pastedTextMaxLength = 30_000;
// A name and a phone number fit in far less. Both caps keep the parser's work small.
export const pastedLineMaxLength = 200;
export const maxPastedLines = 1_000;

/** A guest as the host adds one: a name and an optional phone number ("" for none). */
export const newGuestSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Enter the guest's name")
		.max(guestNameMaxLength, `Use at most ${guestNameMaxLength} characters`),
	phone: phoneSchema
});

/**
 * The guest design picker's value: "event" for the event's design, or a design
 * of the guest's own. Left out, it is "event".
 */
export const guestDesignChoiceSchema = z
	.union([z.literal("event"), designIdSchema], { error: "Pick a design" })
	.default("event");

export type GuestDesignChoice = z.output<typeof guestDesignChoiceSchema>;

/** The stored design for a picker value: null means the event's design applies. */
export function toGuestDesignId(choice: GuestDesignChoice): DesignId | null {
	return choice === "event" ? null : choice;
}

/** The picker value for a stored design. */
export function toGuestDesignChoice(designId: DesignId | null): GuestDesignChoice {
	return designId ?? "event";
}

/** A guest as the host adds one in the Add one guest form, with their design. */
export const addGuestSchema = newGuestSchema.extend({ design: guestDesignChoiceSchema });

/** A guest as the host edits one. No seat limit means the event's default applies. */
export const guestDetailsSchema = newGuestSchema.extend({
	seatLimit: z
		.number({ error: "Enter a seat limit, or leave it empty" })
		.int("Use a whole number")
		.min(1, "Allow at least 1 seat")
		.max(maxSeatLimit, `Use at most ${maxSeatLimit} seats`)
		.optional(),
	design: guestDesignChoiceSchema
});

function lineProblem({ line, name, phone }: { line: number; name: string; phone: string }) {
	if (name === "") return `Line ${line} has a phone number but no name.`;
	const result = newGuestSchema.safeParse({ name, phone });
	return result.success ? null : `Line ${line}: ${result.error.issues[0].message}.`;
}

// Checks the raw lines before the parser reads them.
function rawLinesProblem(text: string): string | null {
	const lines = text.split(/\r?\n/);
	if (lines.length > maxPastedLines) return "This list has too many lines. Paste it in parts.";
	const longLine = lines.findIndex(line => line.trim().length > pastedLineMaxLength);
	if (longLine === -1) return null;
	return `Line ${longLine + 1} is too long. Use at most ${pastedLineMaxLength} characters.`;
}

/**
 * The paste form's schema, which checks every pasted line. The form validates with
 * it; the Server Action uses pastedGuestsSchema, which runs the same checks
 * and turns the text into guests.
 */
export const pastedGuestsFormSchema = z
	.object({
		text: z.string().max(pastedTextMaxLength, "This list is too long. Paste it in parts."),
		/** One design for every guest in the list. */
		design: guestDesignChoiceSchema
	})
	.superRefine(({ text }, ctx) => {
		const rawProblem = rawLinesProblem(text);
		if (rawProblem) {
			ctx.addIssue({ code: "custom", path: ["text"], message: rawProblem });
			return;
		}
		const lines = parseGuestList(text);
		if (lines.length === 0) {
			ctx.addIssue({ code: "custom", path: ["text"], message: "Paste at least one guest's name" });
			return;
		}
		if (lines.length > maxPastedGuests) {
			ctx.addIssue({
				code: "custom",
				path: ["text"],
				message: `Paste at most ${maxPastedGuests} guests at a time`
			});
			return;
		}
		const problems = lines.flatMap(entry => lineProblem(entry) ?? []);
		if (problems.length > 0) {
			const others = problems.length - 1;
			const more =
				others === 0 ? "" : ` ${others} more ${others === 1 ? "line needs" : "lines need"} fixing.`;
			ctx.addIssue({ code: "custom", path: ["text"], message: `${problems[0]}${more}` });
		}
	});

/**
 * A pasted guest list: one guest per line, with an optional phone number on
 * each line, and the design they all get (null: the event's).
 */
export const pastedGuestsSchema = pastedGuestsFormSchema.transform(({ text, design }) => ({
	guests: parseGuestList(text).map(({ name, phone }) => newGuestSchema.parse({ name, phone })),
	designId: toGuestDesignId(design)
}));

export type NewGuest = z.output<typeof newGuestSchema>;
export type AddGuestInput = z.input<typeof addGuestSchema>;
export type AddGuestValues = z.output<typeof addGuestSchema>;
export type GuestDetailsInput = z.input<typeof guestDetailsSchema>;
export type GuestDetailsValues = z.output<typeof guestDetailsSchema>;
export type PastedGuestsInput = z.input<typeof pastedGuestsFormSchema>;
export type PastedGuestsValues = z.output<typeof pastedGuestsFormSchema>;
export type PastedGuests = z.output<typeof pastedGuestsSchema>;
