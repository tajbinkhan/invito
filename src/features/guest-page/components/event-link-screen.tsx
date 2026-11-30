import { GuestPageOpening } from "./guest-page-opening";
import { InvitationUnavailable } from "./invitation-unavailable";
import { loadEventLink } from "@/features/guest-page/utils/load-event-link";

/**
 * The event link route's screen (ADR 0008): the card and details with a
 * greeting that names no one. Visitors can only view for now, so the page
 * gets no RSVP actions. Render it inside <Suspense>.
 */
export async function EventLinkScreen({ code }: { code: string }) {
	const result = await loadEventLink(code);
	if (result.status === "unavailable") return <InvitationUnavailable />;
	return <GuestPageOpening page={result.page} />;
}
