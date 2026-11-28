"use client";

import {
	ArrowExpand01Icon,
	Cancel01Icon,
	ZoomInAreaIcon,
	ZoomOutAreaIcon
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger
} from "@/components/ui/dialog";

import { InvitationCard } from "@/features/designs/components/invitation-card";
import { cardFontVariables } from "@/features/designs/utils/card-fonts";
import {
	cardOpenClass,
	cardOpenMarkClass,
	viewerButtonClass
} from "@/features/guest-page/utils/guest-page-classes";
import type { GuestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

type CardViewerProps = {
	page: GuestPageContent;
	text: GuestPageText;
	/** The card as the page shows it. A tap on it opens the full view. */
	children: ReactNode;
};

/**
 * Wraps the guest page's card so a tap opens it full screen, where the guest
 * can read every line. The full view fits the card to the screen's width and
 * scrolls; Zoom in doubles its size, and the guest scrolls to move around it.
 * The browser's own pinch zoom also works.
 */
export function CardViewer({ page, text, children }: CardViewerProps) {
	const [zoomed, setZoomed] = useState(false);
	const scrollRef = useRef<HTMLDivElement>(null);

	// The card's text is centred, so a zoomed card starts in the middle rather
	// than at its left edge.
	useEffect(() => {
		const area = scrollRef.current;
		if (!area || !zoomed) return;
		area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
	}, [zoomed]);

	return (
		<Dialog
			onOpenChange={open => {
				// Each opening starts at the fitted size.
				if (!open) setZoomed(false);
			}}
		>
			{/* As wide as the slot and as tall as the card, so the tap area and the
			    mark sit on the card even when a narrow screen leaves the slot taller. */}
			<div className="relative w-full">
				{children}
				<DialogTrigger render={<Button variant="ghost" className={cardOpenClass} />}>
					<span className="sr-only">{text.cardView.open}</span>
					<span aria-hidden="true" className={cardOpenMarkClass}>
						<HugeiconsIcon icon={ArrowExpand01Icon} strokeWidth={2} className="size-4.5" />
					</span>
				</DialogTrigger>
			</div>

			{/* The dialog renders outside the page, so it brings the design's
			    palette, the card fonts and the language with it. */}
			<DialogContent
				showCloseButton={false}
				lang={page.language}
				data-zoomed={zoomed || undefined}
				className={cn("gp-viewer", `gp-design-${page.designId}`, cardFontVariables)}
			>
				<DialogTitle className="sr-only">{page.card.title || text.card}</DialogTitle>
				{/* Bottom right, in reach of a thumb: Close at the bottom, Zoom above it. */}
				<div className="gp-viewer-actions absolute right-4 z-10 flex flex-col gap-3">
					<Button
						variant="outline"
						size="icon"
						className={viewerButtonClass}
						onClick={() => setZoomed(current => !current)}
					>
						<HugeiconsIcon icon={zoomed ? ZoomOutAreaIcon : ZoomInAreaIcon} strokeWidth={2} />
						<span className="sr-only">{zoomed ? text.cardView.zoomOut : text.cardView.zoomIn}</span>
					</Button>
					<DialogClose
						render={<Button variant="outline" size="icon" className={viewerButtonClass} />}
					>
						<HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
						<span className="sr-only">{text.cardView.close}</span>
					</DialogClose>
				</div>
				{/* The bottom padding lets the card's last lines scroll clear of the buttons. */}
				<div ref={scrollRef} className="min-h-0 flex-1 overflow-auto px-4 pt-4 pb-36">
					<div className="gp-viewer-card mx-auto">
						<InvitationCard
							designId={page.designId}
							content={page.card}
							className="gp-card-shadow"
						/>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
