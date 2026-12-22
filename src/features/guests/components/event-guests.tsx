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
	/** "YYYY-MM-DDTHH:MM", or "" when RSVPs close at the start. */
	rsvpDeadline: string;
};

/** "8 Dec" from "2026-12-08T23:59". */
function shortDeadline(deadline: string): string {
	const [year, month, day] = deadline.slice(0, 10).split("-").map(Number);
	return new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "short",
		timeZone: "UTC"
	}).format(new Date(Date.UTC(year, month - 1, day)));
}

/** The Guests area of the event page. Reads the session and the database. */
export async function EventGuests({ eventId, canShare, rsvpDeadline }: EventGuestsProps) {
	const host = await requireHost();
	const [list, shareSettings] = await Promise.all([
		invitations.listGuests(host.id, eventId),
		invitations.getShareSettings(host.id, eventId)
	]);
	if (!list || !shareSettings) return null;

	const count = list.guests.length;
	const seats = list.defaultSeatLimit;
	const rowContext = { appUrl, event: list, now: new Date() };
	return (
		<section aria-labelledby="guests-heading" className="flex flex-col gap-6">
			<h2 id="guests-heading" className="sr-only">
				Guests
			</h2>
			{count > 0 ? (
				<GuestTotals
					totals={list.totals}
					notSent={list.guests.filter(entry => entry.sentAt === null).length}
					rsvpCloses={
						rsvpDeadline
							? `RSVP closes ${shortDeadline(rsvpDeadline)}`
							: "RSVP closes when the event starts"
					}
				/>
			) : null}
			<p className="text-muted-foreground text-small">
				Each guest can bring up to{" "}
				<b className="text-foreground font-semibold">
					{seats} {seats === 1 ? "person" : "people"}
				</b>
				, themselves included, unless you give them their own seat limit. Change the default under
				Details.
			</p>
			<GuestListEditor
				eventId={list.eventId}
				defaultSeatLimit={seats}
				eventDesignId={list.eventDesignId}
				guests={list.guests.map(entry => toGuestRow(entry, rowContext))}
				share={{
					eventTitle: shareSettings.eventTitle,
					template: shareSettings.template,
					reminderTemplate: shareSettings.reminderTemplate,
					canShare
				}}
			/>
		</section>
	);
}

export function EventGuestsSkeleton() {
	return (
		<div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading the guest list">
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{[0, 1, 2, 3].map(index => (
					<Skeleton key={index} className="h-24" />
				))}
			</div>
			<Skeleton className="h-11" />
			<Skeleton className="h-80" />
		</div>
	);
}
