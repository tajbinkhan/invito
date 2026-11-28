import { io } from "next/cache";

import { Skeleton } from "@/components/ui/skeleton";

import { GuestPageOpening } from "./guest-page-opening";
import { requireHost } from "@/features/auth/utils/session";
import { designIdSchema } from "@/features/designs/schemas/design-id";
import { invitations } from "@/features/invitations/utils/app-invitations";

/**
 * The host's preview of the guest page, for a draft or published event. It
 * opens with the envelope as a guest's link does, in preview mode and with
 * no RecordOpened, so nothing is written. Render it inside <Suspense>.
 */
export async function HostPreviewScreen({
	eventId,
	design
}: {
	eventId: string;
	/** The ?design= query value. Anything that is not a design shows the event's. */
	design?: string | string[];
}) {
	await io();
	const host = await requireHost();
	const designId = designIdSchema.safeParse(design);
	const page = await invitations.previewInvitation(
		host.id,
		eventId,
		designId.success ? designId.data : undefined
	);
	if (!page) {
		return (
			<main className="flex h-dvh items-center justify-center px-6 text-center">
				<p className="text-muted-foreground text-sm">This event does not exist.</p>
			</main>
		);
	}
	// The preview gets no RSVP actions, so its form can be filled in but never sent.
	return <GuestPageOpening page={page} mode="preview" />;
}

export function HostPreviewSkeleton() {
	return (
		<main
			className="flex h-dvh flex-col items-center gap-4 px-4 pt-4"
			aria-busy="true"
			aria-label="Loading the preview"
		>
			<Skeleton className="h-6 w-40" />
			<Skeleton className="aspect-5/7 w-full max-w-sm" />
		</main>
	);
}
