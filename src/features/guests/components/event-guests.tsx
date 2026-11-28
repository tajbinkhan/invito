import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { GuestListEditor } from "./guest-list-editor";
import { GuestTotals } from "./guest-totals";
import { requireHost } from "@/features/auth/utils/session";
import { toGuestRow } from "@/features/guests/utils/guest-row";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { appUrl } from "@/features/sharing/utils/app-url";

type EventGuestsProps = {
	eventId: string;
	/** True once the event is published, so its invitation links work. */
	canShare: boolean;
};

/** The Guests area of the event page. Reads the session and the database. */
export async function EventGuests({ eventId, canShare }: EventGuestsProps) {
	const host = await requireHost();
	const [list, shareSettings] = await Promise.all([
		invitations.listGuests(host.id, eventId),
		invitations.getShareSettings(host.id, eventId)
	]);
	if (!list || !shareSettings) return null;

	const count = list.guests.length;
	return (
		<section aria-labelledby="guests-heading" className="flex flex-col gap-6">
			<header className="flex flex-col gap-1">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h2 id="guests-heading" className="font-heading text-2xl font-medium">
						Guests
					</h2>
					{count > 0 ? (
						<Button
							variant="outline"
							size="sm"
							nativeButton={false}
							render={<a href={`/events/${list.eventId}/guests.csv`} download />}
						>
							<HugeiconsIcon icon={Download01Icon} strokeWidth={2} data-icon="inline-start" />
							Download CSV
						</Button>
					) : null}
				</div>
				<p className="text-muted-foreground text-sm">
					{count === 1 ? "1 guest" : `${count} guests`}. Each guest can bring up to{" "}
					{list.defaultSeatLimit} {list.defaultSeatLimit === 1 ? "person" : "people"}, themselves
					included, unless you give them their own seat limit.
				</p>
				{canShare ? null : (
					<p className="text-muted-foreground text-sm">
						Publish the event to send invitations. Its links don&apos;t work while it is a draft.
					</p>
				)}
			</header>
			{count > 0 ? (
				<GuestTotals
					totals={list.totals}
					notSent={list.guests.filter(entry => entry.sentAt === null).length}
				/>
			) : null}
			<GuestListEditor
				eventId={list.eventId}
				defaultSeatLimit={list.defaultSeatLimit}
				guests={list.guests.map(entry => toGuestRow(entry, appUrl))}
				share={{
					eventTitle: shareSettings.eventTitle,
					template: shareSettings.template,
					canShare
				}}
			/>
		</section>
	);
}

export function EventGuestsSkeleton() {
	return (
		<div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the guest list">
			<Skeleton className="h-7 w-28" />
			<div className="grid gap-8 lg:grid-cols-5">
				<Skeleton className="h-72 w-full lg:col-span-2" />
				<Skeleton className="h-72 w-full lg:col-span-3" />
			</div>
		</div>
	);
}
