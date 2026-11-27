import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { ShareMessageForm } from "./share-message-form";
import { requireHost } from "@/features/auth/utils/session";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import { saveShareMessageAction } from "@/features/invitations/actions/share-actions";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { appUrl } from "@/features/sharing/utils/app-url";
import { invitationLink } from "@/features/sharing/utils/link-preview";
import { defaultShareTemplate } from "@/features/sharing/utils/share-message";

// An invented name for the preview while the event has no guests.
const sampleGuestName: Record<EventLanguage, string> = { bn: "রহিম উদ্দিন", en: "Rahim Uddin" };

/** The Share area of the event page: the message every guest gets. Reads the session and the database. */
export async function EventShare({ eventId }: { eventId: string }) {
	const host = await requireHost();
	const [settings, list] = await Promise.all([
		invitations.getShareSettings(host.id, eventId),
		invitations.listGuests(host.id, eventId)
	]);
	if (!settings || !list) return null;

	const firstGuest = list.guests.at(0);
	const preview = firstGuest
		? { guestName: firstGuest.name, link: invitationLink(appUrl, firstGuest.code) }
		: {
				guestName: sampleGuestName[settings.language],
				link: invitationLink(appUrl, "guest-code")
			};

	return (
		<section aria-labelledby="share-heading" className="flex flex-col gap-6">
			<header className="flex flex-col gap-1">
				<h2 id="share-heading" className="font-heading text-xl font-semibold">
					Share message
				</h2>
				<p className="text-muted-foreground text-sm">
					The WhatsApp button in the guest list sends this message, filled in for each guest. Write
					it once for the whole event.
				</p>
			</header>
			<Card className="lg:max-w-2xl">
				<CardContent>
					<ShareMessageForm
						template={settings.template}
						defaultTemplate={defaultShareTemplate(settings.language)}
						eventTitle={settings.eventTitle}
						preview={preview}
						onSave={saveShareMessageAction.bind(null, eventId)}
					/>
				</CardContent>
			</Card>
		</section>
	);
}

export function EventShareSkeleton() {
	return (
		<div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the share message">
			<Skeleton className="h-7 w-40" />
			<Skeleton className="h-64 w-full lg:max-w-2xl" />
		</div>
	);
}
