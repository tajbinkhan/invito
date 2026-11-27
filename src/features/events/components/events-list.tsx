import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { eventTypeNames } from "@/features/card-content/types/event-type";
import { formatEventDate, formatEventTime } from "@/features/card-content/utils/format";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { requireHost } from "@/features/auth/utils/session";
import { invitations } from "@/features/invitations/utils/app-invitations";
import type { EventSummary } from "@/features/invitations/utils/invitations";

const languageNames = { bn: "Bengali", en: "English" } as const;

function EventCard({ event }: { event: EventSummary }) {
	const when = `${formatEventDate(event.startsAt, event.timeZone, "en")}, ${formatEventTime(event.startsAt, event.timeZone, "en")}`;
	return (
		<li>
			<Link
				href={`/events/${event.id}`}
				className="block rounded-4xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<Card className="transition-colors hover:bg-muted/50">
					<CardHeader>
						<div className="flex flex-wrap items-center gap-2">
							<CardTitle>
								<h2>{event.title}</h2>
							</CardTitle>
							<Badge variant={event.status === "draft" ? "secondary" : "default"}>
								{event.status === "draft" ? "Draft" : "Published"}
							</Badge>
						</div>
						<CardDescription>
							{eventTypeNames[event.eventType]} in {languageNames[event.language]} · {when} ·{" "}
							{event.venueName}
						</CardDescription>
					</CardHeader>
				</Card>
			</Link>
		</li>
	);
}

// The signed-in host's events. Reads the session, so render it inside
// <Suspense>. Redirects to sign-in when nobody is signed in.
export async function EventsList() {
	const host = await requireHost();
	const events = await invitations.listEvents(host.id);

	return (
		<div className="flex flex-col gap-8">
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex flex-col gap-1">
					<h1 className="font-heading text-2xl font-semibold">Your events</h1>
					<p className="text-sm text-muted-foreground">Signed in as {host.email}</p>
				</div>
				<div className="flex items-center gap-2">
					<Button nativeButton={false} render={<Link href="/events/new" />}>
						New event
					</Button>
					<SignOutButton />
				</div>
			</header>
			{events.length === 0 ? (
				<Card>
					<CardHeader>
						<CardTitle>
							<h2>No events yet</h2>
						</CardTitle>
						<CardDescription>
							Create an event to make its card. It shows here as a draft until you publish it.
						</CardDescription>
					</CardHeader>
				</Card>
			) : (
				<ul className="flex flex-col gap-4">
					{events.map(event => (
						<EventCard key={event.id} event={event} />
					))}
				</ul>
			)}
		</div>
	);
}

export function EventsListSkeleton() {
	return (
		<div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading your events">
			<div className="flex flex-col gap-2">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-4 w-64" />
			</div>
			<Skeleton className="h-28 w-full" />
		</div>
	);
}
