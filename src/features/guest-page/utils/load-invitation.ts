import { io } from "next/cache";
import { cache } from "react";

import type { OpenInvitationResult } from "@/features/invitations/types/guest-page-content";
import { invitations } from "@/features/invitations/utils/app-invitations";

/**
 * Opens an invitation from the database, once per request: the page and its
 * link preview tags (generateMetadata) share the result. No "use cache", so a
 * host's edit shows on the next load. Server only.
 */
export const loadInvitation = cache(async (code: string): Promise<OpenInvitationResult> => {
	// Request time only: the database driver must not run while Next.js
	// prerenders the route's shell (Cache Components).
	await io();
	return invitations.openInvitation(code);
});
