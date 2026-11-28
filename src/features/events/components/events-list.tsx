import { Add01Icon, Alert02Icon, SentIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

import { EventStatusBadge } from "./event-status-badge";
import { requireHost } from "@/features/auth/utils/session";
import { ArchArt } from "@/features/brand/components/arch-art";
import { eventTypeNames } from "@/features/card-content/types/event-type";
import { formatEventDate, formatEventTime } from "@/features/card-content/utils/format";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import { describeDaysUntil } from "@/features/events/utils/days-until";
import { honoreeNames } from "@/features/events/utils/honoree-names";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";
import type { GuestListTotals } from "@/features/invitations/utils/guest-list";
import type { HostEvent } from "@/features/invitations/utils/invitations";

const languageNames = { bn: "Bengali", en: "English" } as const;

const plural = (count: number, one: string, other: string) =>
	`${count} ${count === 1 ? one : other}`;

type EventOverview = {
	event: HostEvent;
	startsAt: Date;
	guestCount: number;
	notSent: number;
	totals: GuestListTotals;
};

function NewEventButton({ label = "New event" }: { label?: string }) {
	return (
		<Button size="lg" nativeButton={false} render={<Link href="/events/new" />}>
			<HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
			{label}
		</Button>
	);
}

/** Coming, not coming and no answer as one bar, split by guests, with a legend in words. */
function RsvpProgress({ totals, guestCount }: { totals: GuestListTotals; guestCount: number }) {
	if (guestCount === 0) return <p className="text-muted-foreground text-small">No guests yet.</p>;
	const share = (count: number) => `${(count / guestCount) * 100}%`;
	const { attending } = totals;
	return (
		<div className="flex flex-col gap-2">
			<div aria-hidden="true" className="bg-secondary flex h-2 overflow-hidden rounded-full">
				<span className="bg-success" style={{ width: share(attending.guests) }} />
				<span className="bg-destructive/75" style={{ width: share(totals.notAttending) }} />
				<span className="bg-line-strong" style={{ width: share(totals.noAnswer) }} />
			</div>
			<p className="text-muted-foreground text-small flex flex-wrap gap-x-3.5 gap-y-1 tabular-nums">
				<span className="inline-flex items-center gap-1.5">
					<span aria-hidden="true" className="bg-success size-2 rounded-xs" />
					<b className="text-foreground font-semibold">
						{plural(attending.guests, "guest", "guests")}
					</b>{" "}
					coming ({plural(attending.people, "person", "people")})
				</span>
				<span className="inline-flex items-center gap-1.5">
					<span aria-hidden="true" className="bg-destructive/75 size-2 rounded-xs" />
					{totals.notAttending} not coming
				</span>
				<span className="inline-flex items-center gap-1.5">
					<span aria-hidden="true" className="bg-line-strong size-2 rounded-xs" />
					{totals.noAnswer} no answer
				</span>
			</p>
		</div>
	);
}

/** What the host should do next for this event, if anything. */
function Attention({ overview }: { overview: EventOverview }) {
	const className = "text-warning text-small flex items-center gap-1.5 font-semibold";
	if (overview.event.status === "draft") {
		return (
			<p className={className}>
				<HugeiconsIcon icon={Alert02Icon} strokeWidth={2} className="size-4" />
				Draft: guest links don&apos;t work until you publish
			</p>
		);
	}
	if (overview.notSent > 0) {
		return (
			<p className={className}>
				<HugeiconsIcon icon={SentIcon} strokeWidth={2} className="size-4" />
				{plural(overview.notSent, "guest", "guests")} not sent yet
			</p>
		);
	}
	if (overview.guestCount === 0) return null;
	return <p className="text-muted-foreground text-small">Every guest has their invitation</p>;
}

function EventCard({ overview, now }: { overview: EventOverview; now: Date }) {
	const { event, startsAt } = overview;
	const { details } = event;
	const when = `${formatEventDate(startsAt, details.timeZone, "en")}, ${formatEventTime(startsAt, details.timeZone, "en")}`;
	const names = honoreeNames(details.honorees, details.language);
	const bengali = details.language === "bn" ? "font-bengali" : undefined;
	return (
		<li className="bg-card hover:border-line-strong hover:shadow-soft focus-within:border-primary relative grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-2xl border p-4 transition-[border-color,box-shadow] lg:grid-cols-[6rem_minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
			<div aria-hidden="true">
				<InvitationCard designId={event.designId} content={buildCardContent(details)} />
			</div>
			<div className="flex min-w-0 flex-col gap-3">
				<div className="flex flex-wrap items-center gap-2">
					<EventStatusBadge status={event.status} />
					<span className="text-muted-foreground text-small">
						{describeDaysUntil(startsAt, details.timeZone, now)}
					</span>
				</div>
				<h2 lang={details.language} className={cn("text-lg leading-snug font-semibold", bengali)}>
					{/* The link covers the whole card, so the card is one click target. */}
					<Link
						href={`/events/${event.id}`}
						className="focus-visible:after:outline-primary outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2"
					>
						{details.title}
					</Link>
				</h2>
				{names ? (
					<p lang={details.language} className={cn("font-medium", bengali)}>
						{names}
					</p>
				) : null}
				<p className="text-muted-foreground text-sm">
					{eventTypeNames[details.eventType]} · {languageNames[details.language]} card · {when}
					<br />
					<span lang={details.language}>{details.venueName}</span>
				</p>
			</div>
			<div className="col-span-2 flex min-w-0 flex-col gap-3 lg:col-span-1">
				<RsvpProgress totals={overview.totals} guestCount={overview.guestCount} />
				<Attention overview={overview} />
			</div>
		</li>
	);
}

/** Each event with its start instant and guest counts, read in parallel. */
async function loadOverviews(hostId: string): Promise<EventOverview[]> {
	const summaries = await invitations.listEvents(hostId);
	const loaded = await Promise.all(
		summaries.map(async summary => {
			const [event, list] = await Promise.all([
				invitations.getEvent(hostId, summary.id),
				invitations.listGuests(hostId, summary.id)
			]);
			if (!event || !list) return null;
			return {
				event,
				startsAt: summary.startsAt,
				guestCount: list.guests.length,
				notSent: list.guests.filter(guest => guest.sentAt === null).length,
				totals: list.totals
			};
		})
	);
	return loaded
		.filter(overview => overview !== null)
		.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

// The signed-in host's events, soonest first. Reads the session, so render it
// inside <Suspense>. Redirects to sign-in when nobody is signed in.
export async function EventsList() {
	const host = await requireHost();
	const overviews = await loadOverviews(host.id);
	const now = new Date();
	const next = overviews.find(overview => overview.startsAt.getTime() > now.getTime());

	return (
		<div className="flex flex-col gap-6">
			<header className="flex flex-wrap items-end justify-between gap-4">
				<div className="flex flex-col gap-1">
					<p className="text-gold-foreground text-xs font-bold tracking-widest uppercase">
						{next
							? `Next: ${eventTypeNames[next.event.details.eventType]} ${describeDaysUntil(next.startsAt, next.event.details.timeZone, now).toLowerCase()}`
							: "Your celebrations"}
					</p>
					<h1 className="font-heading text-4xl leading-tight font-medium">Your events</h1>
				</div>
				<NewEventButton />
			</header>
			{overviews.length === 0 ? (
				<Empty>
					<EmptyHeader>
						<EmptyMedia>
							<ArchArt />
						</EmptyMedia>
						<EmptyTitle>
							<h2>No events yet</h2>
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
				<ul className="grid gap-4">
					{overviews.map(overview => (
						<EventCard key={overview.event.id} overview={overview} now={now} />
					))}
				</ul>
			)}
		</div>
	);
}

export function EventsListSkeleton() {
	return (
		<div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading your events">
			<div className="flex flex-col gap-2">
				<Skeleton className="h-4 w-40" />
				<Skeleton className="h-10 w-56" />
			</div>
			{[0, 1, 2].map(index => (
				<div
					key={index}
					className="bg-card grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-2xl border p-4"
				>
					<Skeleton className="aspect-5/7" />
					<div className="flex flex-col gap-3">
						<Skeleton className="h-5 w-3/5" />
						<Skeleton className="h-3.5 w-4/5" />
						<Skeleton className="h-2 w-full" />
					</div>
				</div>
			))}
		</div>
	);
}
