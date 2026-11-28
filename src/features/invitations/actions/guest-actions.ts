"use server";

import { refresh } from "next/cache";
import type { z } from "zod";

import { requireHost } from "@/features/auth/utils/session";
import {
	addGuestSchema,
	guestDetailsSchema,
	pastedGuestsSchema,
	toGuestDesignId
} from "@/features/invitations/schemas/guest-schemas";
import type {
	AddGuestsActionResult,
	GuestActionResult
} from "@/features/invitations/types/guest-action-result";
import type { SaveFailure } from "@/features/invitations/types/save-event-result";
import { invitations } from "@/features/invitations/utils/app-invitations";

// Guest list Server Actions. Each one gets the host from the session,
// validates its input with the form's schema, and calls the invitation module,
// which refuses another host's event or guest. A success refreshes the page so
// the guest list shows the change.

function invalid(error: z.ZodError): SaveFailure {
	return {
		ok: false,
		message: "Some details need fixing. Check the highlighted fields.",
		fieldErrors: error.issues.map(issue => ({ path: issue.path.join("."), message: issue.message }))
	};
}

const eventNotFound: SaveFailure = {
	ok: false,
	message: "This event could not be found.",
	fieldErrors: []
};

const guestNotFound: SaveFailure = {
	ok: false,
	message: "This guest is no longer on the list.",
	fieldErrors: []
};

export async function addGuestAction(
	eventId: unknown,
	input: unknown
): Promise<AddGuestsActionResult> {
	const host = await requireHost();
	const parsed = addGuestSchema.safeParse(input);
	if (!parsed.success) return invalid(parsed.error);
	if (typeof eventId !== "string") return eventNotFound;

	const result = await invitations.addGuest(
		host.id,
		eventId,
		{ name: parsed.data.name, phone: parsed.data.phone },
		toGuestDesignId(parsed.data.design)
	);
	if (!result) return eventNotFound;
	refresh();
	return { ok: true, added: result.guests.length, duplicateNames: result.duplicateNames };
}

export async function addPastedGuestsAction(
	eventId: unknown,
	input: unknown
): Promise<AddGuestsActionResult> {
	const host = await requireHost();
	const parsed = pastedGuestsSchema.safeParse(input);
	if (!parsed.success) return invalid(parsed.error);
	if (typeof eventId !== "string") return eventNotFound;

	const result = await invitations.addGuests(
		host.id,
		eventId,
		parsed.data.guests,
		parsed.data.designId
	);
	if (!result) return eventNotFound;
	refresh();
	return { ok: true, added: result.guests.length, duplicateNames: result.duplicateNames };
}

export async function updateGuestAction(
	guestId: unknown,
	input: unknown
): Promise<GuestActionResult> {
	const host = await requireHost();
	const parsed = guestDetailsSchema.safeParse(input);
	if (!parsed.success) return invalid(parsed.error);
	if (typeof guestId !== "string") return guestNotFound;

	const updated = await invitations.updateGuest(host.id, guestId, {
		name: parsed.data.name,
		phone: parsed.data.phone,
		seatLimit: parsed.data.seatLimit ?? null,
		designId: toGuestDesignId(parsed.data.design)
	});
	if (!updated) return guestNotFound;
	refresh();
	return { ok: true };
}

export async function removeGuestAction(guestId: unknown): Promise<GuestActionResult> {
	const host = await requireHost();
	if (typeof guestId !== "string") return guestNotFound;

	const removed = await invitations.removeGuest(host.id, guestId);
	if (!removed) return guestNotFound;
	refresh();
	return { ok: true };
}
