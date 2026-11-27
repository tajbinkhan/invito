"use server";

import { getCurrentHost } from "@/features/auth/utils/session";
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
