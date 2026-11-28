import type { FieldPath } from "react-hook-form";

import type { EventType } from "@/features/card-content/types/event-type";
import type { EventDetailsInput } from "@/features/invitations/schemas/event-schemas";

// The steps that split the event form when a host creates an event. Each step
// owns some top-level fields of the form and is checked before the next one.

export const eventFormStepIds = ["wording", "when-where", "inviters", "extras"] as const;

export type EventFormStepId = (typeof eventFormStepIds)[number];

const stepFields = {
	wording: ["title", "greeting", "honorees"],
	"when-where": [
		"date",
		"startTime",
		"timeZone",
		"bengaliDate",
		"venueName",
		"address",
		"mapsUrl"
	],
	inviters: ["inviters"],
	extras: ["note", "bismillah", "rsvpDeadline", "defaultSeatLimit"]
} as const satisfies Record<EventFormStepId, readonly FieldPath<EventDetailsInput>[]>;

const stepTitles: Record<EventFormStepId, string> = {
	wording: "Wording and honorees",
	"when-where": "Date and venue",
	inviters: "Inviters",
	extras: "Note and RSVP"
};

/** The step's heading. Other has no honorees, so its first step is only the wording. */
export function eventFormStepTitle(stepId: EventFormStepId, eventType: EventType): string {
	if (stepId === "wording" && eventType === "other") return "Wording";
	return stepTitles[stepId];
}

/** The form fields a step shows and checks before the host moves on. */
export function eventFormStepFields(stepId: EventFormStepId): readonly FieldPath<EventDetailsInput>[] {
	return stepFields[stepId];
}

/**
 * The index of the step that shows the field at this form path, such as
 * "venueName" or "inviters.0.name". -1 when no step shows it.
 */
export function eventFormStepOfPath(path: string): number {
	return eventFormStepIds.findIndex(stepId =>
		stepFields[stepId].some(field => path === field || path.startsWith(`${field}.`))
	);
}
