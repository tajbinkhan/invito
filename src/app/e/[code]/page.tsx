import type { Metadata } from "next";
import { Suspense } from "react";

import { EventLinkScreen } from "@/features/guest-page/components/event-link-screen";
import { GuestInvitationSkeleton } from "@/features/guest-page/components/guest-invitation-screen";
import { loadEventLink } from "@/features/guest-page/utils/load-event-link";
import { appUrl } from "@/features/sharing/utils/app-url";
import { eventLinkMetadata } from "@/features/sharing/utils/link-preview";

// The event link page (ADR 0008). Its metadata gives WhatsApp the event's
// title, keeps the page out of search engines and stops the URL going out as a
// referrer, like the guest page.
export async function generateMetadata({ params }: PageProps<"/e/[code]">): Promise<Metadata> {
	const { code } = await params;
	return eventLinkMetadata(await loadEventLink(code), appUrl, code);
}

// As on the guest page, link preview bots wait for generateMetadata's database
// read, and the event link is never navigated to from inside the app.
export const instant = false;

export default function EventLinkPage({ params }: PageProps<"/e/[code]">) {
	return (
		<Suspense fallback={<GuestInvitationSkeleton />}>
			{params.then(({ code }) => (
				<EventLinkScreen code={code} />
			))}
		</Suspense>
	);
}
