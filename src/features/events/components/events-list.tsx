import { Add01Icon, Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

import { EventStatusBadge } from "./event-status-badge";
import { requireHost } from "@/features/auth/utils/session";
import { eventTypeNames } from "@/features/card-content/types/event-type";
import { formatEventDate, formatEventTime } from "@/features/card-content/utils/format";
import { describeDaysUntil } from "@/features/events/utils/days-until";
import { invitations } from "@/features/invitations/utils/app-invitations";
import type { EventSummary } from "@/features/invitations/utils/invitations";

const languageNames = { bn: "Bengali", en: "English" } as const;

function NewEventButton({ label = "New event" }: { label?: string }) {
	return (
		<Button size="lg" nativeButton={false} render={<Link href="/events/new" />}>
			<HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
			{label}
		</Button>
	);
}

function EventCard({ event, now }: { event: EventSummary; now: Date }) {
	const when = `${formatEventDate(event.startsAt, event.timeZone, "en")}, ${formatEventTime(event.startsAt, event.timeZone, "en")}`;
	return (
		<li className="bg-card hover:border-control focus-within:border-primary relative flex flex-col gap-3 rounded-2xl border p-5 transition-colors hover:shadow-sm">
			<div className="flex flex-wrap items-center gap-2">
				<EventStatusBadge status={event.status} />
				<span className="text-muted-foreground text-sm">
					{describeDaysUntil(event.startsAt, event.timeZone, now)}
				</span>
			</div>
			<h2
				lang={event.language}
				className={cn(
					"text-lg leading-snug font-semibold",
					event.language === "bn" && "font-bengali"
				)}
			>
				{/* The link covers the whole card, so the card is one click target. */}
				<Link
					href={`/events/${event.id}`}
					className="focus-visible:after:ring-ring/50 outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3"
				>
					{event.title}
				</Link>
			</h2>
			<p className="text-muted-foreground text-sm">
				{eventTypeNames[event.eventType]} · {languageNames[event.language]} card · {when}
				<br />
				<span lang={event.language}>{event.venueName}</span>
			</p>
			{event.status === "draft" ? (
				<p className="text-warning flex items-center gap-1.5 text-sm font-semibold">
					<HugeiconsIcon icon={Alert02Icon} strokeWidth={2} className="size-4" />
					Guest links don&apos;t work until you publish
				</p>
			) : null}
		</li>
	);
}

// The signed-in host's events, soonest first. Reads the session, so render it
// inside <Suspense>. Redirects to sign-in when nobody is signed in.
export async function EventsList() {
	const host = await requireHost();
	const events = await invitations.listEvents(host.id);
	const now = new Date();
	const sorted = [...events].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

	return (
		<div className="flex flex-col gap-8">
			<header className="flex flex-wrap items-end justify-between gap-4">
				<div className="flex flex-col gap-1">
					<p className="text-gold-foreground text-xs font-bold tracking-widest uppercase">
						Your celebrations
					</p>
					<h1 className="font-heading text-4xl font-medium">Your events</h1>
				</div>
				{events.length > 0 ? <NewEventButton /> : null}
			</header>
			{events.length === 0 ? (
				<Empty className="bg-card border-control border border-dashed">
					<EmptyHeader>
						<EmptyTitle>
							<h2 className="font-heading text-2xl">No events yet</h2>
						</EmptyTitle>
						<EmptyDescription>
							Create an event to make its card. It stays a draft, with links that don&apos;t work
							yet, until you publish it.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<NewEventButton label="Create your first event" />
					</EmptyContent>
				</Empty>
			) : (
				<ul className="grid gap-4 md:grid-cols-2">
					{sorted.map(event => (
						<EventCard key={event.id} event={event} now={now} />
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
				<Skeleton className="h-4 w-32" />
				<Skeleton className="h-10 w-56" />
			</div>
			<div className="grid gap-4 md:grid-cols-2">
				<Skeleton className="h-40 w-full rounded-2xl" />
				<Skeleton className="h-40 w-full rounded-2xl" />
			</div>
		</div>
	);
}
