"use server";

import { getCurrentHost } from "@/features/auth/utils/session";
import { rsvpAnswerSchema } from "@/features/invitations/schemas/rsvp-schemas";
import type { RsvpActionResult } from "@/features/invitations/types/rsvp";
import { invitations } from "@/features/invitations/utils/app-invitations";

// Guest-side Server Actions. Guests never sign in (ADR 0002): the invitation
// code is the only credential, and the invitation module checks it.

/**
 * Records that the guest opened their invitation. The guest page calls it
 * from the browser after the page loads, so link-preview fetches (WhatsApp)
 * never count. Nothing is recorded when the signed-in viewer is the event's host.
 */
export async function recordOpenedAction(code: unknown): Promise<void> {
	if (typeof code !== "string") return;
	const viewer = await getCurrentHost();
	await invitations.recordOpened(code, viewer?.id ?? null);
}

/**
 * Gives or changes the guest's RSVP. The invitation module checks the party
 * size against the guest's seat limit and refuses once RSVPs are closed.
 */
export async function submitRsvpAction(code: unknown, answer: unknown): Promise<RsvpActionResult> {
	const parsed = rsvpAnswerSchema.safeParse(answer);
	if (typeof code !== "string" || !parsed.success) return { status: "invalid" };
	return invitations.submitRsvp(code, parsed.data);
}

/** Cancels the guest's RSVP, so they have not answered. */
export async function cancelRsvpAction(code: unknown): Promise<RsvpActionResult> {
	if (typeof code !== "string") return { status: "invalid" };
	return invitations.cancelRsvp(code);
}
