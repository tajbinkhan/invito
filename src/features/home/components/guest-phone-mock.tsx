import { cn } from "@/lib/utils";

import { InvitationCard } from "@/features/designs/components/invitation-card";
import { cardFontVariables } from "@/features/designs/utils/card-fonts";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import "@/features/guest-page/components/guest-page.css";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

// The invented Bengali wedding the design picker uses, never a real card.
const sampleCard = buildCardContent(sampleEventDetails("wedding", "bn"));

/**
 * A picture of the guest page in a phone frame, for the home page: the
 * greeting, the card and the bottom bar, in the Green arch palette. Nothing
 * in it can be pressed.
 */
export function GuestPhoneMock() {
	return (
		<div
			role="img"
			aria-label="A guest's phone showing their invitation, addressed to them by name, with Details and RSVP buttons"
			className="border-bezel shadow-soft mx-auto h-160 max-h-[78dvh] w-full max-w-97.5 overflow-hidden rounded-[2.25rem] border-10"
		>
			<div
				lang="bn"
				aria-hidden="true"
				className={cn(
					"gp-root gp-design-green-arch flex h-full flex-col items-center",
					cardFontVariables
				)}
			>
				<p className="mt-5 mb-3.5 text-center">
					<span className="gp-muted">প্রিয়</span>
					<span className="gp-name">রহিম উদ্দিন</span>
				</p>
				<div className="gp-card-shadow mx-4 w-3/4 shrink-0">
					<InvitationCard designId="green-arch" content={sampleCard} />
				</div>
				<div className="gp-sheet mt-auto flex w-full flex-col gap-2.5 rounded-t-[1.25rem] px-4 pt-3 pb-4">
					<p className="gp-muted text-center text-sm">
						<b className="font-semibold text-(--gp-ink)">১৪</b> দিন{" "}
						<b className="font-semibold text-(--gp-ink)">৩</b> ঘণ্টা{" "}
						<b className="font-semibold text-(--gp-ink)">৪২</b> মিনিট বাকি
					</p>
					<div className="grid grid-cols-[0.8fr_1.2fr] gap-2.5">
						<span className="text-body flex h-12 items-center justify-center rounded-full border border-(--gp-accent) font-semibold">
							বিস্তারিত
						</span>
						<span className="text-body flex h-12 items-center justify-center rounded-full bg-(--gp-accent) font-semibold text-(--gp-on-accent)">
							উপস্থিতি জানান
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}
