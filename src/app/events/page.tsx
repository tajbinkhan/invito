import type { Metadata } from "next";
import { Suspense } from "react";

import { EventsList, EventsListSkeleton } from "@/features/events/components/events-list";

export const metadata: Metadata = { title: "Your events | Invito" };

export default function EventsPage() {
	return (
		<main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-10 sm:px-6">
			<Suspense fallback={<EventsListSkeleton />}>
				<EventsList />
			</Suspense>
		</main>
	);
}
