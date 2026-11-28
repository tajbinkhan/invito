import { Alert02Icon, ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { CreateEventFlow } from "./create-event-flow";
import { DeleteEvent } from "./delete-event";
import { EditEventForm } from "./edit-event-form";
import { EventStatusBadge } from "./event-status-badge";
import { EventTabs } from "./event-tabs";
import { PublishEvent } from "./publish-event";
import { requireHost } from "@/features/auth/utils/session";
import { eventTypeNames } from "@/features/card-content/types/event-type";
import { formatEventDate, formatEventTime } from "@/features/card-content/utils/format";
import { designs } from "@/features/designs/components/designs";
import { describeDaysUntil } from "@/features/events/utils/days-until";
import { EventGuests, EventGuestsSkeleton } from "@/features/guests/components/event-guests";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { zonedDateTimeToInstant } from "@/features/invitations/utils/zoned-time";
import { EventShare, EventShareSkeleton } from "@/features/sharing/components/event-share";
import { UnsavedChangesProvider } from "@/features/unsaved-changes/components/unsaved-changes-provider";

const languageNames = { bn: "Bengali", en: "English" } as const;

// Server screens for /events/new and /events/[eventId]. They read the session
// (and the database), so pages render them inside <Suspense>.

function BackToEvents() {
	return (
		<Button
			variant="ghost"
			className="self-start"
			nativeButton={false}
			render={<Link href="/events" />}
		>
			<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
			Your events
		</Button>
	);
}

export async function NewEventScreen() {
	await requireHost();
	return (
		<div className="flex flex-col gap-6">
			<BackToEvents />
			<CreateEventFlow />
		</div>
	);
}

export async function EditEventScreen({ eventId }: { eventId: string }) {
	const host = await requireHost();
	const event = await invitations.getEvent(host.id, eventId);

	if (!event) {
		// Also shown for another host's event, so nobody learns that it exists.
		return (
			<div className="flex flex-col gap-6">
				<BackToEvents />
				<Card>
					<CardHeader>
						<CardTitle>
							<h1>Event not found</h1>
						</CardTitle>
						<CardDescription>
							This event does not exist, or it belongs to another account.
						</CardDescription>
					</CardHeader>
				</Card>
			</div>
		);
	}

	const { details } = event;
	const startsAt = zonedDateTimeToInstant(details.date, details.startTime, details.timeZone);
	const draft = event.status === "draft";
	return (
		<div className="flex flex-col gap-6">
			<BackToEvents />
			<header className="flex flex-col gap-4">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-2">
						<div className="flex flex-wrap items-center gap-2">
							<EventStatusBadge status={event.status} />
							<span className="text-muted-foreground text-sm">
								{eventTypeNames[details.eventType]} · {languageNames[details.language]} card ·{" "}
								{designs[event.designId].name}
							</span>
						</div>
						<h1
							lang={details.language}
							className={cn(
								"font-heading text-3xl leading-tight font-medium sm:text-4xl",
								details.language === "bn" && "font-bengali font-semibold"
							)}
						>
							{details.title}
						</h1>
						{startsAt ? (
							<p className="text-muted-foreground">
								{formatEventDate(startsAt, details.timeZone, "en")},{" "}
								{formatEventTime(startsAt, details.timeZone, "en")} ·{" "}
								<span lang={details.language}>{details.venueName}</span> ·{" "}
								<span className="text-foreground font-semibold">
									{describeDaysUntil(startsAt, details.timeZone, new Date())}
								</span>
							</p>
						) : null}
					</div>
					<div className="flex flex-wrap items-center gap-2 max-sm:w-full">
						<DeleteEvent eventId={event.id} />
						{draft ? <PublishEvent eventId={event.id} /> : null}
					</div>
				</div>
				{draft ? (
					<Alert className="border-warning/40 bg-warning-soft">
						<HugeiconsIcon icon={Alert02Icon} strokeWidth={2} className="text-warning" />
						<AlertTitle>This event is a draft</AlertTitle>
						<AlertDescription>
							You can add guests now, but their invitation links don&apos;t work until you publish.
						</AlertDescription>
					</Alert>
				) : null}
			</header>
			<UnsavedChangesProvider>
				<EventTabs
					eventId={event.id}
					defaultTab={draft ? "details" : "guests"}
					details={
						<EditEventForm
							eventId={event.id}
							status={event.status}
							designId={event.designId}
							details={event.details}
						/>
					}
					guests={
						<Suspense fallback={<EventGuestsSkeleton />}>
							<EventGuests eventId={event.id} canShare={event.status === "published"} />
						</Suspense>
					}
					share={
						<Suspense fallback={<EventShareSkeleton />}>
							<EventShare eventId={event.id} />
						</Suspense>
					}
				/>
			</UnsavedChangesProvider>
		</div>
	);
}

export function EventScreenSkeleton() {
	return (
		<div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the event">
			<Skeleton className="h-8 w-32" />
			<Skeleton className="h-8 w-64" />
			<div className="grid gap-10 lg:grid-cols-5">
				<Skeleton className="h-96 w-full lg:col-span-3" />
				<Skeleton className="aspect-5/7 w-full lg:col-span-2" />
			</div>
		</div>
	);
}
