import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { CreateEventFlow } from "./create-event-flow";
import { EditEventForm } from "./edit-event-form";
import { DeleteEvent } from "./delete-event";
import { EventTabs } from "./event-tabs";
import { PublishEvent } from "./publish-event";
import { requireHost } from "@/features/auth/utils/session";
import { EventGuests, EventGuestsSkeleton } from "@/features/guests/components/event-guests";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { EventShare, EventShareSkeleton } from "@/features/sharing/components/event-share";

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

	return (
		<div className="flex flex-col gap-6">
			<BackToEvents />
			<header className="flex flex-wrap items-center gap-3">
				<h1 className="font-heading text-2xl font-semibold">{event.details.title}</h1>
				<Badge variant={event.status === "draft" ? "secondary" : "default"}>
					{event.status === "draft" ? "Draft" : "Published"}
				</Badge>
				<div className="ms-auto flex flex-wrap items-center gap-2">
					<DeleteEvent eventId={event.id} />
					{event.status === "draft" ? <PublishEvent eventId={event.id} /> : null}
				</div>
			</header>
			<EventTabs eventId={event.id}>
				<EditEventForm
					eventId={event.id}
					status={event.status}
					designId={event.designId}
					details={event.details}
				/>
				<Separator />
				<Suspense fallback={<EventShareSkeleton />}>
					<EventShare eventId={event.id} />
				</Suspense>
				<Separator />
				<Suspense fallback={<EventGuestsSkeleton />}>
					<EventGuests eventId={event.id} canShare={event.status === "published"} />
				</Suspense>
			</EventTabs>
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
