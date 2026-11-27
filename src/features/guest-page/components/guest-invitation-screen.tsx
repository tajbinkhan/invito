import { Skeleton } from "@/components/ui/skeleton";

import { GuestPage } from "./guest-page";
import { InvitationUnavailable } from "./invitation-unavailable";
import { RecordOpened } from "./record-opened";
import { loadInvitation } from "@/features/guest-page/utils/load-invitation";

/**
 * The guest route's screen. It reads the invitation from the database on
 * every request, with no cache, so a host's edit shows on the next load.
 * Render it inside <Suspense>.
 */
export async function GuestInvitationScreen({ code }: { code: string }) {
	const result = await loadInvitation(code);
	if (result.status === "unavailable") return <InvitationUnavailable />;

	return (
		<>
			<GuestPage page={result.page} mode="guest" />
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
