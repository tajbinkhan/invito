import { Skeleton } from "@/components/ui/skeleton";

import { GuestListEditor } from "./guest-list-editor";
import { GuestTotals } from "./guest-totals";
import { requireHost } from "@/features/auth/utils/session";
import { toGuestRow } from "@/features/guests/utils/guest-row";
import { invitations } from "@/features/invitations/utils/app-invitations";

/** The Guests area of the event page. Reads the session and the database. */
export async function EventGuests({ eventId }: { eventId: string }) {
	const host = await requireHost();
	const list = await invitations.listGuests(host.id, eventId);
	if (!list) return null;

	const count = list.guests.length;
	return (
		<section aria-labelledby="guests-heading" className="flex flex-col gap-6">
			<header className="flex flex-col gap-1">
				<h2 id="guests-heading" className="font-heading text-xl font-semibold">
					Guests
				</h2>
				<p className="text-muted-foreground text-sm">
					{count === 1 ? "1 guest" : `${count} guests`}. Each guest can bring up to{" "}
					{list.defaultSeatLimit} {list.defaultSeatLimit === 1 ? "person" : "people"}, themselves
					included, unless you give them their own seat limit.
				</p>
			</header>
			{count > 0 ? <GuestTotals totals={list.totals} /> : null}
			<GuestListEditor
				eventId={list.eventId}
				defaultSeatLimit={list.defaultSeatLimit}
				guests={list.guests.map(toGuestRow)}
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
