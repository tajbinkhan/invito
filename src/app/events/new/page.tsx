import type { Metadata } from "next";
import { Suspense } from "react";

import { EventScreenSkeleton, NewEventScreen } from "@/features/events/components/event-screens";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "New event" };

export default function NewEventPage() {
	return (
		<main className="mx-auto flex w-full max-w-290 flex-1 flex-col px-4 pt-8 pb-16 sm:px-6">
			<Suspense fallback={<EventScreenSkeleton />}>
				<NewEventScreen />
			</Suspense>
		</main>
	);
}
