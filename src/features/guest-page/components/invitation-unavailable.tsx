import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle
} from "@/components/ui/empty";

import { ArchArt } from "@/features/brand/components/arch-art";
import { unavailableText } from "@/features/guest-page/utils/guest-page-text";

/**
 * What a link shows when its invitation does not work: an unknown code, a
 * removed guest, a draft or a deleted event. The same page for every reason,
 * in Bengali and English because the event (and its language) is unknown.
 */
export function InvitationUnavailable() {
	return (
		<main className="flex min-h-dvh flex-1 items-center justify-center px-4 py-10">
			<Empty className="max-w-130 gap-5">
				<EmptyMedia>
					<ArchArt />
				</EmptyMedia>
				<EmptyHeader lang="bn">
					<EmptyTitle>
						<h1 className="font-bengali text-2xl font-semibold">{unavailableText.bn.title}</h1>
					</EmptyTitle>
					<EmptyDescription>{unavailableText.bn.body}</EmptyDescription>
				</EmptyHeader>
				<EmptyHeader lang="en" className="w-full border-t pt-5">
					<EmptyTitle>
						<p>{unavailableText.en.title}</p>
					</EmptyTitle>
					<EmptyDescription>{unavailableText.en.body}</EmptyDescription>
				</EmptyHeader>
			</Empty>
		</main>
	);
}
