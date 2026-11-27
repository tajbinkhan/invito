import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

import { unavailableText } from "@/features/guest-page/utils/guest-page-text";

/**
 * What a link shows when its invitation does not work: an unknown code, a
 * removed guest, a draft or a deleted event. The same page for every reason,
 * in Bengali and English because the event (and its language) is unknown.
 */
export function InvitationUnavailable() {
	return (
		<main className="flex min-h-dvh flex-1 items-center justify-center px-4 py-10">
			<Empty>
				<EmptyHeader lang="bn">
					<EmptyTitle>
						<h1>{unavailableText.bn.title}</h1>
					</EmptyTitle>
					<EmptyDescription>{unavailableText.bn.body}</EmptyDescription>
				</EmptyHeader>
				<EmptyHeader lang="en">
					<EmptyTitle>
						<p>{unavailableText.en.title}</p>
					</EmptyTitle>
					<EmptyDescription>{unavailableText.en.body}</EmptyDescription>
				</EmptyHeader>
			</Empty>
		</main>
	);
}
