import { Skeleton } from "@/components/ui/skeleton";

import { EventLinkCard } from "./event-link-card";
import { requireHost } from "@/features/auth/utils/session";
import {
	resetEventLinkAction,
	setEventLinkAction
} from "@/features/invitations/actions/event-link-actions";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { appUrl } from "@/features/sharing/utils/app-url";
import { eventLinkUrl } from "@/features/sharing/utils/link-preview";

/** The event link panel on the guest list tab. Reads the session and the database. */
export async function EventLinkPanel({ eventId }: { eventId: string }) {
	const host = await requireHost();
	const link = await invitations.getEventLink(host.id, eventId);
	if (!link) return null;

	return (
		<EventLinkCard
			on={link.on}
			url={link.code ? eventLinkUrl(appUrl, link.code) : null}
			published={link.published}
			onToggle={setEventLinkAction.bind(null, eventId)}
			onReset={resetEventLinkAction.bind(null, eventId)}
		/>
	);
}

export function EventLinkPanelSkeleton() {
	return <Skeleton className="h-36" aria-busy="true" aria-label="Loading the event link" />;
}
