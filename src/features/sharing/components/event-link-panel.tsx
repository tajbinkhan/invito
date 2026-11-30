import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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

/** Reads the event link and the share settings, or null when either is missing or fails. */
async function loadEventLink(hostId: string, eventId: string) {
	try {
		const [link, shareSettings] = await Promise.all([
			invitations.getEventLink(hostId, eventId),
			invitations.getShareSettings(hostId, eventId)
		]);
		return link && shareSettings ? { link, shareSettings } : null;
	} catch {
		return null;
	}
}

/** The event link panel on the guest list tab. Reads the session and the database. */
export async function EventLinkPanel({ eventId }: { eventId: string }) {
	const host = await requireHost();
	const loaded = await loadEventLink(host.id, eventId);
	if (!loaded) return <EventLinkPanelError />;

	const { link, shareSettings } = loaded;
	const url = link.code ? eventLinkUrl(appUrl, link.code) : null;
	return (
		<EventLinkCard
			on={link.on}
			url={url}
			published={link.published}
			message={url ? buildEventLinkMessage(shareSettings, url) : ""}
			onToggle={setEventLinkAction.bind(null, eventId)}
			onReset={resetEventLinkAction.bind(null, eventId)}
		/>
	);
}

function EventLinkPanelError() {
	return (
		<Alert variant="destructive">
			<HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
			<AlertTitle>Couldn&apos;t load the event link</AlertTitle>
			<AlertDescription>Reload the page to try again.</AlertDescription>
		</Alert>
	);
}

export function EventLinkPanelSkeleton() {
	return <Skeleton className="h-36" aria-busy="true" aria-label="Loading the event link" />;
}
