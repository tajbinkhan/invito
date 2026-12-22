import { Skeleton } from "@/components/ui/skeleton";

import { ShareMessageForm } from "./share-message-form";
import { requireHost } from "@/features/auth/utils/session";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import {
	saveReminderMessageAction,
	saveShareMessageAction
} from "@/features/invitations/actions/share-actions";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { appUrl } from "@/features/sharing/utils/app-url";
import { invitationLink } from "@/features/sharing/utils/link-preview";
import {
	defaultReminderTemplate,
	defaultShareTemplate
} from "@/features/sharing/utils/share-message";

// An invented name for the preview while the event has no guests.
const sampleGuestName: Record<EventLanguage, string> = { bn: "রহিম উদ্দিন", en: "Rahim Uddin" };

/** The Share area of the event page: the invitation message and the reminder. Reads the session and the database. */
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

	const shared = {
		eventTitle: settings.eventTitle,
		preview,
		previewIsSample: !firstGuest,
		language: settings.language
	};
	return (
		<section aria-label="Share messages" className="flex flex-col gap-10">
			<ShareMessageForm
				{...shared}
				template={settings.template}
				defaultTemplate={defaultShareTemplate(settings.language)}
				onSave={saveShareMessageAction.bind(null, eventId)}
			/>
			<ShareMessageForm
				{...shared}
				kind="reminder"
				template={settings.reminderTemplate}
				defaultTemplate={defaultReminderTemplate(settings.language)}
				onSave={saveReminderMessageAction.bind(null, eventId)}
			/>
		</section>
	);
}

export function EventShareSkeleton() {
	return (
		<div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the share messages">
			<div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23.75rem]">
				<Skeleton className="h-96 rounded-2xl" />
				<Skeleton className="h-64 rounded-2xl" />
			</div>
		</div>
	);
}
