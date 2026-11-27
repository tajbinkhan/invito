import type { Metadata } from "next";
import { Suspense } from "react";

import {
	HostPreviewScreen,
	HostPreviewSkeleton
} from "@/features/guest-page/components/host-preview-screen";

// Loaded inside the Preview tab's frame on the event page. Host only, and
// kept out of search engines like the guest page.
export const metadata: Metadata = {
	title: "Preview | Invito",
	robots: { index: false, follow: false }
};

export default function EventPreviewPage({ params }: PageProps<"/events/[eventId]/preview">) {
	return (
		<Suspense fallback={<HostPreviewSkeleton />}>
			{params.then(({ eventId }) => (
				<HostPreviewScreen eventId={eventId} />
			))}
		</Suspense>
	);
}
