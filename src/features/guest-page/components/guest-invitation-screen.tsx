import { io } from "next/cache";

import { Skeleton } from "@/components/ui/skeleton";

import { GuestPageOpening } from "./guest-page-opening";
import { InvitationUnavailable } from "./invitation-unavailable";
import { RecordOpened } from "./record-opened";
import {
	cancelRsvpAction,
	submitRsvpAction
} from "@/features/invitations/actions/invitation-actions";
import { invitations } from "@/features/invitations/utils/app-invitations";

/**
 * The guest route's screen. It reads the invitation from the database on
 * every request, with no cache, so a host's edit shows on the next load.
 * Render it inside <Suspense>.
 */
export async function GuestInvitationScreen({ code }: { code: string }) {
	// Request time only: the database driver must not run while Next.js
	// prerenders the route's shell (Cache Components).
	await io();
	const result = await invitations.openInvitation(code);
	if (result.status === "unavailable") return <InvitationUnavailable />;

	// The RSVP actions are bound to this invitation's code, which the guest's
	// link already carries; the server checks it on every call.
	const rsvpActions = {
		submit: submitRsvpAction.bind(null, code),
		cancel: cancelRsvpAction.bind(null, code)
	};

	return (
		<>
			<GuestPageOpening page={result.page} rsvpActions={rsvpActions} />
			<RecordOpened code={code} />
		</>
	);
}

export function GuestInvitationSkeleton() {
	return (
		<main
			className="flex h-dvh flex-col items-center gap-4 px-4 pt-4"
			aria-busy="true"
			aria-label="Loading the invitation"
		>
			<Skeleton className="h-6 w-40" />
			<Skeleton className="aspect-5/7 w-full max-w-sm" />
		</main>
	);
}
