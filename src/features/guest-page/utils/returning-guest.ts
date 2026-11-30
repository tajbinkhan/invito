import { cookies } from "next/headers";

import { invitations } from "@/features/invitations/utils/app-invitations";
import { eventLinkCookieName } from "@/features/invitations/utils/event-link-cookie";

/**
 * The invitation code of the guest this browser joined as through the event
 * link with this code, or null. The cookie's code counts only when it is a
 * guest of this event, so a cookie from elsewhere is ignored. Server only;
 * call it inside <Suspense>.
 */
export async function returningGuestCode(code: string): Promise<string | null> {
	const kept = (await cookies()).get(eventLinkCookieName)?.value;
	if (!kept) return null;
	return (await invitations.isEventLinkGuest(code, kept)) ? kept : null;
}
