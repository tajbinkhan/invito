"use client";

import type { Ref } from "react";

import { Button } from "@/components/ui/button";

import "./envelope.css";
import type { CardContent } from "@/features/card-content/types/card-content";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import type { DesignId } from "@/features/designs/schemas/design-id";
import {
	envelopeButtonClass,
	envelopeSkipClass
} from "@/features/guest-page/utils/guest-page-classes";
import type { GuestPageText } from "@/features/guest-page/utils/guest-page-text";

type EnvelopeSceneProps = {
	text: GuestPageText;
	/** Null on the event link: the greeting names no one. */
	guestName: string | null;
	designId: DesignId;
	card: CardContent;
	/** The flap is open and the card rises out. */
	opening: boolean;
	/** The empty envelope drops away. */
	exiting: boolean;
	/** The card in the final layout has taken over: hide this one. */
	cardHidden: boolean;
	/** The box around the card inside the envelope, to measure it. */
	cardRef: Ref<HTMLDivElement>;
	onOpen: () => void;
	onSkip: () => void;
};

/**
 * The sealed envelope the guest page opens with, fully controlled by its
 * parent (GuestPageOpening). It sits under the page's card stage, which lets
 * taps through until the card lands. Timings live in envelope.css.
 */
export function EnvelopeScene({
	text,
	guestName,
	designId,
	card,
	opening,
	exiting,
	cardHidden,
	cardRef,
	onOpen,
	onSkip
}: EnvelopeSceneProps) {
	return (
		<section
			aria-label={text.envelope.region}
			data-opening={opening || undefined}
			data-exiting={exiting || undefined}
			className="gp-envelope flex flex-col items-center justify-center gap-5.5 px-4"
		>
			<p className="gp-envelope-greeting gp-muted text-body text-center">
				{guestName === null ? (
					<b className="font-semibold text-(--gp-ink)">{text.unnamedGreeting}</b>
				) : (
					<>
						{text.dear} <b className="font-semibold text-(--gp-ink)">{guestName}</b>
					</>
				)}
			</p>

			<div className="gp-envelope-art">
				<div className="gp-envelope-body" aria-hidden="true">
					<div className="gp-envelope-back" />
					<div className="gp-envelope-flap" />
				</div>

				{/* Clipped at the envelope's bottom edge, free to rise out of the top. */}
				<div className="gp-envelope-pocket" aria-hidden="true">
					<div ref={cardRef} data-hidden={cardHidden || undefined} className="gp-envelope-card">
						<InvitationCard designId={designId} content={card} />
					</div>
				</div>

				<div className="gp-envelope-front" aria-hidden="true" />
				<p className="gp-envelope-seal">{text.envelope.seal}</p>

				{/* The whole envelope is the button; the drawing above is only paint. */}
				<Button
					variant="ghost"
					aria-label={text.envelope.open}
					disabled={opening}
					onClick={onOpen}
					className={envelopeButtonClass}
				/>
			</div>

			<div inert={opening} className="gp-envelope-hint flex flex-col items-center gap-5">
				<p className="gp-muted text-body">{text.envelope.tapToOpen}</p>
				<Button variant="link" className={envelopeSkipClass} onClick={onSkip}>
					{text.envelope.skip}
				</Button>
			</div>
		</section>
	);
}
