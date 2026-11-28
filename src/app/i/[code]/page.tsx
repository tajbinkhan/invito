import type { Metadata } from "next";
import { Suspense } from "react";

import {
	GuestInvitationScreen,
	GuestInvitationSkeleton
} from "@/features/guest-page/components/guest-invitation-screen";
import { loadInvitation } from "@/features/guest-page/utils/load-invitation";
import { appUrl } from "@/features/sharing/utils/app-url";
import { invitationMetadata } from "@/features/sharing/utils/link-preview";

// Link preview tags for WhatsApp: the guest's personal title. The picture
// comes from opengraph-image.ts next to this file (ADR 0007). The tags also
// keep the page out of search engines and stop the URL (the guest's only
// credential, ADR 0002) going out as a referrer.
export async function generateMetadata({ params }: PageProps<"/i/[code]">): Promise<Metadata> {
	const { code } = await params;
	return invitationMetadata(await loadInvitation(code), appUrl, code);
}

// Link preview bots (WhatsApp, Facebook) get the metadata in <head>, so their
// render waits for generateMetadata's database read. Next.js 16.4.6's dev
// check then logs a false "did not produce a static shell" invariant for each
// bot request. The guest page is never navigated to from inside the app, so
// it doesn't need the instant navigation check.
export const instant = false;

export default function InvitationPage({ params }: PageProps<"/i/[code]">) {
	return (
		<Suspense fallback={<GuestInvitationSkeleton />}>
			{params.then(({ code }) => (
				<GuestInvitationScreen code={code} />
			))}
		</Suspense>
	);
}
