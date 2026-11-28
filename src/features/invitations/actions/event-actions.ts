"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";

import { requireHost } from "@/features/auth/utils/session";
import { designIdSchema } from "@/features/designs/schemas/design-id";
import { eventDetailsSchema } from "@/features/invitations/schemas/event-schemas";
import type { ChangeDesignResult } from "@/features/invitations/types/change-design-result";
import type { DeleteEventResult } from "@/features/invitations/types/delete-event-result";
import type { PublishEventResult } from "@/features/invitations/types/publish-event-result";
import type { SaveEventResult, SaveFailure } from "@/features/invitations/types/save-event-result";
import { invitations } from "@/features/invitations/utils/app-invitations";

// Server Actions are public endpoints: each one gets the host from the
// session, validates its input with the form's schema, and calls the
// invitation module. The host id never comes from the client.

const eventNotFound = "This event could not be found.";
const pickADesign = "Pick a design for the card.";

function invalidDetails(error: z.ZodError): SaveFailure {
	return {
		ok: false,
		message: "Some details need fixing. Check the highlighted fields.",
		fieldErrors: error.issues.map(issue => ({ path: issue.path.join("."), message: issue.message }))
	};
}

export async function createDraftEventAction(
	input: unknown,
	designId: unknown
): Promise<SaveEventResult> {
	const host = await requireHost();
	const design = designIdSchema.safeParse(designId);
	if (!design.success) return { ok: false, message: pickADesign, fieldErrors: [] };
	const parsed = eventDetailsSchema.safeParse(input);
	if (!parsed.success) return invalidDetails(parsed.error);

	const created = await invitations.createDraftEvent(host.id, parsed.data, design.data);
	return { ok: true, eventId: created.id };
}

export async function updateEventAction(
	eventId: unknown,
	input: unknown
): Promise<SaveEventResult> {
	const host = await requireHost();
	const parsed = eventDetailsSchema.safeParse(input);
	if (!parsed.success) return invalidDetails(parsed.error);
	if (typeof eventId !== "string") {
		return { ok: false, message: eventNotFound, fieldErrors: [] };
	}

	const updated = await invitations.updateEvent(host.id, eventId, parsed.data);
	if (!updated) {
		return { ok: false, message: eventNotFound, fieldErrors: [] };
	}
	// Guest pages read the database on every load, so they already show the
	// change; this refreshes the host's own view of the event.
	refresh();
	return { ok: true, eventId: updated.id };
}

export async function changeDesignAction(
	eventId: unknown,
	designId: unknown
): Promise<ChangeDesignResult> {
	const host = await requireHost();
	const design = designIdSchema.safeParse(designId);
	if (!design.success) return { ok: false, message: pickADesign };
	if (typeof eventId !== "string") return { ok: false, message: eventNotFound };

	const changed = await invitations.changeDesign(host.id, eventId, design.data);
	if (!changed) return { ok: false, message: eventNotFound };
	// The guest list on the same page reads the event's design on the server,
	// so its add and edit forms only offer the new design after a refresh.
	refresh();
	return { ok: true, designId: changed.designId };
}

export async function publishEventAction(eventId: unknown): Promise<PublishEventResult> {
	const host = await requireHost();
	if (typeof eventId !== "string") return { ok: false, message: eventNotFound };

	const published = await invitations.publishEvent(host.id, eventId);
	if (!published) return { ok: false, message: eventNotFound };
	refresh();
	return { ok: true };
}

export async function deleteEventAction(eventId: unknown): Promise<DeleteEventResult> {
	const host = await requireHost();
	if (typeof eventId !== "string") return { ok: false, message: eventNotFound };

	const deleted = await invitations.deleteEvent(host.id, eventId);
	if (!deleted) return { ok: false, message: eventNotFound };
	// Throws to navigate, so it stays outside any try/catch.
	redirect("/events");
	return { ok: true };
}
