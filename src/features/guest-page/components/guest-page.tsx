"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import "./guest-page.css";
import { GuestSheet } from "./guest-sheet";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import { cardFontVariables } from "@/features/designs/utils/card-fonts";
import { useRsvp } from "@/features/guest-page/hooks/use-rsvp";
import type { RsvpActions } from "@/features/guest-page/types/rsvp-actions";
import { guestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

/** "guest": a real guest's link. "preview": the host's view as a sample guest. */
export type GuestPageMode = "guest" | "preview";

export type GuestPageProps = {
	page: GuestPageContent;
	mode: GuestPageMode;
	/**
	 * The RSVP Server Actions bound to the guest's code. Used only when mode is
	 * "guest": a preview never sends an RSVP, whatever it is given.
	 */
	rsvpActions?: RsvpActions;
};

/**
 * The landed guest page: the greeting, the card filling the screen in the
 * event's design, and the bottom panel. It draws only what it is given, so the
 * guest route and the host's preview both render it; recording opened is the
 * route's job (RecordOpened), never this component's.
 */
export function GuestPage({ page, mode, rsvpActions }: GuestPageProps) {
	const [sheetOpen, setSheetOpen] = useState(false);
	const text = guestPageText[page.language];
	const rsvp = useRsvp(page, mode === "guest" ? (rsvpActions ?? null) : null);

	return (
		<main
			lang={page.language}
			className={cn(
				"gp-root relative h-dvh overflow-hidden",
				`gp-design-${page.designId}`,
				cardFontVariables
			)}
		>
			<div
				data-sheet-open={sheetOpen || undefined}
				className="gp-card-stage absolute inset-x-0 top-0 z-10 flex flex-col items-center px-4 pt-4"
			>
				{mode === "preview" ? (
					<Badge variant="outline" className="gp-badge mb-2 shrink-0">
						{text.preview}
					</Badge>
				) : null}
				<p className="mb-3 shrink-0 text-center">
					<span className="gp-muted">{text.dear} </span>
					<span className="gp-name">{page.guestName}</span>
				</p>
				{/* #9: the envelope hands the card over to this slot (FLIP on .ic-frame). */}
				<div className="flex min-h-0 w-full flex-1 items-start justify-center">
					<div className="gp-card-slot aspect-5/7 h-full max-w-full">
						<InvitationCard
							designId={page.designId}
							content={page.card}
							className="gp-card-shadow"
						/>
					</div>
				</div>
			</div>

			{sheetOpen ? (
				<Button
					variant="ghost"
					tabIndex={-1}
					aria-label={text.closeDetails}
					className="gp-scrim absolute inset-0 z-20 h-auto rounded-none"
					onClick={() => setSheetOpen(false)}
				/>
			) : null}

			<GuestSheet
				page={page}
				text={text}
				rsvp={rsvp}
				open={sheetOpen}
				onOpenChange={setSheetOpen}
			/>
		</main>
	);
}
