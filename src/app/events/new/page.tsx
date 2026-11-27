import type { Metadata } from "next";
import { Suspense } from "react";

import { EventScreenSkeleton, NewEventScreen } from "@/features/events/components/event-screens";

export const metadata: Metadata = { title: "New event | Invito" };

export default function NewEventPage() {
	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 sm:px-6">
			<Suspense fallback={<EventScreenSkeleton />}>
				<NewEventScreen />
			</Suspense>
		</main>
	);
}
