"use server";

import { refresh } from "next/cache";

import { requireHost } from "@/features/auth/utils/session";
import type {
	MarkSentResult,
	SaveShareMessageResult
} from "@/features/invitations/types/share-action-result";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { shareMessageSchema } from "@/features/sharing/schemas/share-message-schema";
import { defaultShareTemplate } from "@/features/sharing/utils/share-message";

// Sharing Server Actions. Each one gets the host from the session, validates
// its input, and calls the invitation module, which refuses another host's
// event or guest.

const eventNotFound: SaveShareMessageResult = {
	ok: false,
	message: "This event could not be found.",
	fieldErrors: []
};

export async function saveShareMessageAction(
	eventId: unknown,
	input: unknown
): Promise<SaveShareMessageResult> {
	const host = await requireHost();
	const parsed = shareMessageSchema.safeParse(input);
	if (!parsed.success) {
		return {
			ok: false,
			message: "The message needs fixing.",
			fieldErrors: parsed.error.issues.map(issue => ({
				path: issue.path.join("."),
				message: issue.message
			}))
		};
	}
	if (typeof eventId !== "string") return eventNotFound;

	const current = await invitations.getShareSettings(host.id, eventId);
	if (!current) return eventNotFound;

	// The default text is stored as "no message of their own", so the event
	// keeps the default in its language if the host later switches language.
	const template =
		parsed.data.template === defaultShareTemplate(current.language) ? null : parsed.data.template;
	const saved = await invitations.saveShareMessage(host.id, eventId, template);
	if (!saved) return eventNotFound;
	refresh();
	return { ok: true };
}

export async function markSentAction(guestId: unknown): Promise<MarkSentResult> {
	const host = await requireHost();
	const guestNotFound: MarkSentResult = {
		ok: false,
		message: "This guest is no longer on the list."
	};
	if (typeof guestId !== "string") return guestNotFound;

	const sentAt = await invitations.markSent(host.id, guestId);
	if (!sentAt) return guestNotFound;
	refresh();
	return { ok: true };
}
