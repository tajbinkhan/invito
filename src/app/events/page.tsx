import type { Metadata } from "next";
import { Suspense } from "react";

import { EventsList, EventsListSkeleton } from "@/features/events/components/events-list";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Your events" };

export default function EventsPage() {
	return (
		<main className="mx-auto flex w-full max-w-290 flex-1 flex-col px-4 pt-8 pb-16 sm:px-6">
			<Suspense fallback={<EventsListSkeleton />}>
				<EventsList />
			</Suspense>
		</main>
	);
}
