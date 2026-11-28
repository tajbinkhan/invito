import type { Metadata } from "next";
import { Suspense } from "react";

import {
	HostPreviewScreen,
	HostPreviewSkeleton
} from "@/features/guest-page/components/host-preview-screen";

// Loaded inside the Preview tab's frame on the event page. Host only, and
// kept out of search engines like the guest page. ?design= previews a design
// some guests have instead of the event's.
export const metadata: Metadata = {
	title: "Preview",
	robots: { index: false, follow: false }
};

export default function EventPreviewPage({
	params,
	searchParams
}: PageProps<"/events/[eventId]/preview">) {
	return (
		<Suspense fallback={<HostPreviewSkeleton />}>
			{Promise.all([params, searchParams]).then(([{ eventId }, query]) => (
				<HostPreviewScreen eventId={eventId} design={query.design} />
			))}
		</Suspense>
	);
}
