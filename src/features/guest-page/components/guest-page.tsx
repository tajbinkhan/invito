"use client";

import { type ReactNode, type Ref, useState } from "react";

import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";

import { CardViewer } from "./card-viewer";
import "./guest-page.css";
import { GuestSheet } from "./guest-sheet";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import { cardFontVariables } from "@/features/designs/utils/card-fonts";
import { useRsvp } from "@/features/guest-page/hooks/use-rsvp";
import type { EventLinkJoinAction, RsvpActions } from "@/features/guest-page/types/rsvp-actions";
import { badgeClass } from "@/features/guest-page/utils/guest-page-classes";
import { guestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

/** "guest": a real guest's link. "preview": the host's view as a sample guest. */
export type GuestPageMode = "guest" | "preview";

/**
 * Lets an opening scene (the envelope) bring the page in.
 * - "waiting": the greeting, card and panel are hidden, but the card slot
 *   keeps its final size so it can be measured.
 * - "landing": the card shows (the opening scene moves it into place) and
 *   the greeting fades in; the panel stays down.
 * - "landed": the panel slides up.
 * `instant` drops the transitions, for a guest who skipped the opening.
 */
export type GuestPageIntro = {
	stage: "waiting" | "landing" | "landed";
	instant: boolean;
	cardSlotRef: Ref<HTMLDivElement>;
};

export type GuestPageProps = {
	page: GuestPageContent;
	mode: GuestPageMode;
	/**
	 * The RSVP Server Actions bound to the guest's code. Used only when mode is
	 * "guest": a preview never sends an RSVP, whatever it is given.
	 */
	rsvpActions?: RsvpActions;
	/**
	 * The event link's join Server Action bound to its code. Used only when
	 * mode is "guest", on a page with no guest name.
	 */
	joinAction?: EventLinkJoinAction;
	/** Without an intro the page renders landed. */
	intro?: GuestPageIntro;
	/** Drawn under the card, such as the envelope while it is open. */
	children?: ReactNode;
};

/**
 * The landed guest page: the greeting, the card filling the screen in the
 * event's design, and the bottom panel. It draws only what it is given, so the
 * guest route and the host's preview both render it; recording opened is the
 * route's job (RecordOpened), never this component's.
 */
export function GuestPage({
	page,
	mode,
	rsvpActions,
	joinAction,
	intro,
	children
}: GuestPageProps) {
	const [sheetOpen, setSheetOpen] = useState(false);
	const text = guestPageText[page.language];
	const rsvp = useRsvp(
		page,
		mode === "guest" ? (rsvpActions ?? null) : null,
		mode === "guest" ? (joinAction ?? null) : null
	);
	const hidden = intro !== undefined && intro.stage !== "landed";

	return (
		<main
			lang={page.language}
			data-intro={intro?.stage}
			data-intro-instant={intro?.instant || undefined}
			className={cn(
				"gp-root relative h-dvh overflow-hidden",
				`gp-design-${page.designId}`,
				cardFontVariables
			)}
		>
			<h1 className="sr-only">
				{text.envelope.region}: {page.card.title}
			</h1>

			{children}

			<div
				data-sheet-open={sheetOpen || undefined}
				inert={hidden}
				aria-hidden={hidden || undefined}
				className="gp-card-stage absolute inset-x-0 top-0 z-10 flex flex-col items-center px-4 pt-4"
			>
				{mode === "preview" ? (
					<Badge variant="outline" className={cn(badgeClass, "mb-2 shrink-0")}>
						{text.preview}
					</Badge>
				) : null}
				<p className="gp-greeting mb-3 shrink-0 text-center">
					{page.guestName === null ? (
						<span className="gp-name">{text.unnamedGreeting}</span>
					) : (
						<>
							<span className="gp-muted">{text.dear} </span>
							<span className="gp-name">{page.guestName}</span>
						</>
					)}
				</p>
				<div className="flex min-h-0 w-full flex-1 items-start justify-center">
					<div ref={intro?.cardSlotRef} className="gp-card-slot aspect-5/7 h-full max-w-full">
						<CardViewer page={page} text={text}>
							<InvitationCard
								designId={page.designId}
								content={page.card}
								className="gp-card-shadow"
							/>
						</CardViewer>
					</div>
				</div>
			</div>

			<div inert={hidden} aria-hidden={hidden || undefined} className="gp-sheet-dock">
				<GuestSheet
					page={page}
					text={text}
					rsvp={rsvp}
					open={sheetOpen}
					onOpenChange={setSheetOpen}
				/>
			</div>
		</main>
	);
}
