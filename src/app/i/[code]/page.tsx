import type { Metadata } from "next";
import { Suspense } from "react";

import {
	GuestInvitationScreen,
	GuestInvitationSkeleton
} from "@/features/guest-page/components/guest-invitation-screen";

// The code in the URL is the guest's only credential (ADR 0002): keep the
// page out of search engines and never send the URL on as a referrer.
export const metadata: Metadata = {
	title: "Invitation | Invito",
	robots: { index: false, follow: false },
	referrer: "no-referrer"
};

export default function InvitationPage({ params }: PageProps<"/i/[code]">) {
	return (
		<Suspense fallback={<GuestInvitationSkeleton />}>
			{params.then(({ code }) => (
				<GuestInvitationScreen code={code} />
			))}
		</Suspense>
	);
}
