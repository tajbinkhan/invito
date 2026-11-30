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
 * The event's own host sees it as a preview with the form turned off,
 * even with a join cookie left over from a test in the same browser.
 * Render it inside <Suspense>.
 */
export async function EventLinkScreen({ code }: { code: string }) {
	const [result, returning] = await Promise.all([loadEventLink(code), returningGuestCode(code)]);
	if (result.status === "unavailable") return <InvitationUnavailable />;

	// The preview gets no join action, so a test click never adds the host.
	// The server refuses the host's join as well. It comes before the
	// returning-visitor redirect, so the host always sees the preview.
	if (result.preview) return <GuestPageOpening page={result.page} mode="preview" />;
	if (returning) redirect(`/i/${returning}`);

	// Bound to the event link's code, which the visitor's link already
	// carries; the server checks it on every call.
	const joinAction = joinEventLinkAction.bind(null, code);

	return <GuestPageOpening page={result.page} joinAction={joinAction} />;
}
