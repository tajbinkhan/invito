"use server";

import type { z } from "zod";

import { requireHost } from "@/features/auth/utils/session";
import { eventDetailsSchema } from "@/features/invitations/schemas/event-schemas";
import type { SaveEventResult, SaveFailure } from "@/features/invitations/types/save-event-result";
import { invitations } from "@/features/invitations/utils/app-invitations";

// Server Actions are public endpoints: each one gets the host from the
// session, validates its input with the form's schema, and calls the
// invitation module. The host id never comes from the client.

function invalidDetails(error: z.ZodError): SaveFailure {
	return {
		ok: false,
		message: "Some details need fixing. Check the highlighted fields.",
		fieldErrors: error.issues.map(issue => ({ path: issue.path.join("."), message: issue.message }))
	};
}

export async function createDraftEventAction(input: unknown): Promise<SaveEventResult> {
	const host = await requireHost();
	const parsed = eventDetailsSchema.safeParse(input);
	if (!parsed.success) return invalidDetails(parsed.error);

	const created = await invitations.createDraftEvent(host.id, parsed.data);
	return { ok: true, eventId: created.id };
}

export async function updateEventAction(eventId: unknown, input: unknown): Promise<SaveEventResult> {
	const host = await requireHost();
	const parsed = eventDetailsSchema.safeParse(input);
	if (!parsed.success) return invalidDetails(parsed.error);
	if (typeof eventId !== "string") {
		return { ok: false, message: "This event could not be found.", fieldErrors: [] };
	}

	const updated = await invitations.updateEvent(host.id, eventId, parsed.data);
	if (!updated) {
		return { ok: false, message: "This event could not be found.", fieldErrors: [] };
	}
	return { ok: true, eventId: updated.id };
}
