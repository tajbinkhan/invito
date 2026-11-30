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
import { buildEventLinkMessage } from "@/features/sharing/utils/share-message";

/** The event link panel on the guest list tab. Reads the session and the database. */
export async function EventLinkPanel({ eventId }: { eventId: string }) {
	const host = await requireHost();
	const [link, shareSettings] = await Promise.all([
		invitations.getEventLink(host.id, eventId),
		invitations.getShareSettings(host.id, eventId)
	]);
	if (!link || !shareSettings) return null;

	const url = link.code ? eventLinkUrl(appUrl, link.code) : null;
	return (
		<EventLinkCard
			on={link.on}
			url={url}
			published={link.published}
			message={
				url
					? buildEventLinkMessage({
							template: shareSettings.isDefault ? null : shareSettings.template,
							language: shareSettings.language,
							eventTitle: shareSettings.eventTitle,
							link: url
						})
					: ""
			}
			onToggle={setEventLinkAction.bind(null, eventId)}
			onReset={resetEventLinkAction.bind(null, eventId)}
		/>
	);
}

export function EventLinkPanelSkeleton() {
	return <Skeleton className="h-36" aria-busy="true" aria-label="Loading the event link" />;
}
