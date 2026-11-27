import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { requireHost } from "@/features/auth/utils/session";

// The signed-in host's events. Reads the session, so render it inside
// <Suspense>. Redirects to sign-in when nobody is signed in.
export async function EventsList() {
	const host = await requireHost();

	return (
		<div className="flex flex-col gap-8">
			<header className="flex items-center justify-between gap-4">
				<div className="flex flex-col gap-1">
					<h1 className="font-heading text-2xl font-semibold">Your events</h1>
					<p className="text-sm text-muted-foreground">Signed in as {host.email}</p>
				</div>
				<SignOutButton />
			</header>
			<Card>
				<CardHeader>
					<CardTitle>
						<h2>No events yet</h2>
					</CardTitle>
					<CardDescription>
						When you create an event, it shows here with its guest list and RSVPs.
					</CardDescription>
				</CardHeader>
			</Card>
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
