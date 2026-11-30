import { redirect } from "next/navigation";

import { GuestPageOpening } from "./guest-page-opening";
import { InvitationUnavailable } from "./invitation-unavailable";
import { loadEventLink } from "@/features/guest-page/utils/load-event-link";
import { returningGuestCode } from "@/features/guest-page/utils/returning-guest";
import { joinEventLinkAction } from "@/features/invitations/actions/event-link-actions";

/**
 * The event link route's screen (ADR 0008): the card and details with a
 * greeting that names no one, and a join form in place of the RSVP form.
 * A visitor who already joined in this browser goes to their own invitation.
 * Render it inside <Suspense>.
 */
export async function EventLinkScreen({ code }: { code: string }) {
	const [result, returning] = await Promise.all([loadEventLink(code), returningGuestCode(code)]);
	if (returning) redirect(`/i/${returning}`);
	if (result.status === "unavailable") return <InvitationUnavailable />;

	// Bound to the event link's code, which the visitor's link already
	// carries; the server checks it on every call.
	const joinAction = joinEventLinkAction.bind(null, code);

	return <GuestPageOpening page={result.page} joinAction={joinAction} />;
}
