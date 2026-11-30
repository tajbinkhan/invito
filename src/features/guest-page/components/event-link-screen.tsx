import { GuestPageOpening } from "./guest-page-opening";
import { InvitationUnavailable } from "./invitation-unavailable";
import { loadEventLink } from "@/features/guest-page/utils/load-event-link";
import { joinEventLinkAction } from "@/features/invitations/actions/event-link-actions";

/**
 * The event link route's screen (ADR 0008): the card and details with a
 * greeting that names no one, and a join form in place of the RSVP form.
 * The event's own host sees it as a preview with the form turned off.
 * Render it inside <Suspense>.
 */
export async function EventLinkScreen({ code }: { code: string }) {
	const result = await loadEventLink(code);
	if (result.status === "unavailable") return <InvitationUnavailable />;

	// The preview gets no join action, so a test click never adds the host.
	// The server refuses the host's join as well.
	if (result.preview) return <GuestPageOpening page={result.page} mode="preview" />;

	// Bound to the event link's code, which the visitor's link already
	// carries; the server checks it on every call.
	const joinAction = joinEventLinkAction.bind(null, code);

	return <GuestPageOpening page={result.page} joinAction={joinAction} />;
}
