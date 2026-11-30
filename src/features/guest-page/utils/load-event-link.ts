import { io } from "next/cache";
import { cache } from "react";

import { getCurrentHost } from "@/features/auth/utils/session";
import type { OpenEventLinkResult } from "@/features/invitations/types/event-link";
import { invitations } from "@/features/invitations/utils/app-invitations";

/**
 * Opens an event link from the database, once per request, so the page and its
 * metadata share the result. No "use cache", so turning the link off or
 * resetting it shows on the next load. The signed-in host, if any, comes
 * from the session, so the event's own host gets the preview. Server only.
 */
export const loadEventLink = cache(async (code: string): Promise<OpenEventLinkResult> => {
	// Request time only. The database driver must not run while Next.js
	// prerenders the route's shell (Cache Components).
	await io();
	const viewer = await getCurrentHost();
	return invitations.openEventLink(code, viewer?.id ?? null);
});
