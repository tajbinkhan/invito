import { z } from "zod";

import { eventLanguages } from "@/features/card-content/types/event-language";
import { eventTypes } from "@/features/card-content/types/event-type";

/** The create flow's first step: what kind of event, and which language its card is in. */
export const eventStartSchema = z.object({
	eventType: z.enum(eventTypes, "Pick an event type"),
	language: z.enum(eventLanguages, "Pick a language")
});

export type EventStartValues = z.infer<typeof eventStartSchema>;
