"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { EnvelopeScene } from "./envelope-scene";
import { GuestPage, type GuestPageIntro, type GuestPageMode } from "./guest-page";
import { useReducedMotion } from "@/features/guest-page/hooks/use-reduced-motion";
import type { EventLinkJoinAction, RsvpActions } from "@/features/guest-page/types/rsvp-actions";
import { glideEasing, glideMs, handoffAtMs } from "@/features/guest-page/utils/envelope-motion";
import { guestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

/**
 * - sealed: the envelope waits for a tap.
 * - opening: the flap opens and the card rises out.
 * - flying: the card in the page has taken over and glides into place while
 *   the empty envelope drops away.
 * - landed: the envelope is gone and the panel comes up.
 */
type Phase = "sealed" | "opening" | "flying" | "landed";

const introStage: Record<Phase, GuestPageIntro["stage"]> = {
	sealed: "waiting",
	opening: "waiting",
	flying: "landing",
	landed: "landed"
};

/**
 * The guest page as a guest first sees it. It opens with the sealed envelope,
 * and the card glides out of it into the full-screen page. With reduced
 * motion on, or after Skip, the page shows landed with nothing moving. The
 * host's preview opens the same way.
 */
export function GuestPageOpening({
	page,
	mode = "guest",
	rsvpActions,
	joinAction
}: {
	page: GuestPageContent;
	mode?: GuestPageMode;
	/** The RSVP Server Actions bound to the guest's code (see GuestPage). */
	rsvpActions?: RsvpActions;
	/** The event link's join Server Action bound to its code (see GuestPage). */
	joinAction?: EventLinkJoinAction;
}) {
	const reduced = useReducedMotion();
	const [phase, setPhase] = useState<Phase>("sealed");
	const [skipped, setSkipped] = useState(false);
	const envelopeCardRef = useRef<HTMLDivElement>(null);
	const cardSlotRef = useRef<HTMLDivElement>(null);
	const shown: Phase = reduced ? "landed" : phase;

	useEffect(() => {
		if (phase !== "opening") return;
		const timer = window.setTimeout(() => setPhase("flying"), handoffAtMs);
		return () => window.clearTimeout(timer);
	}, [phase]);

	// The hand-off (FLIP). In the commit that starts "flying", the envelope's
	// card is hidden and the page's card shown; this layout effect puts the
	// page's card exactly over the envelope's (measured mid-rise) before the
	// browser paints, then glides it home. One card is visible on every frame.
	useLayoutEffect(() => {
		if (phase !== "flying") return;
		const from = envelopeCardRef.current?.querySelector(".ic-frame")?.getBoundingClientRect();
		const target = cardSlotRef.current?.querySelector<HTMLElement>(".ic-frame");
		const to = target?.getBoundingClientRect();
		if (!from || !target || !to || to.width === 0 || typeof target.animate !== "function") {
			// Nothing to measure (or no Web Animations): land without the glide.
			setPhase("landed");
			return;
		}

		const dx = from.left - to.left;
		const dy = from.top - to.top;
		const scale = from.width / to.width;
		target.style.transformOrigin = "0 0";
		const glide = target.animate(
			[
				{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
				{ transform: "translate(0, 0) scale(1)" }
			],
			{ duration: glideMs, easing: glideEasing }
		);
		// A cancelled animation never finishes, so cleanup cannot land early.
		glide.onfinish = () => setPhase("landed");
		return () => {
			glide.cancel();
			target.style.transformOrigin = "";
		};
	}, [phase]);

	function skip() {
		setSkipped(true);
		setPhase("landed");
	}

	const text = guestPageText[page.language];

	return (
		<GuestPage
			page={page}
			mode={mode}
			rsvpActions={rsvpActions}
			joinAction={joinAction}
			intro={{ stage: introStage[shown], instant: skipped || reduced, cardSlotRef }}
		>
			{shown === "landed" ? null : (
				<EnvelopeScene
					text={text}
					guestName={page.guestName}
					designId={page.designId}
					card={page.card}
					opening={shown !== "sealed"}
					exiting={shown === "flying"}
					cardHidden={shown === "flying"}
					cardRef={envelopeCardRef}
					onOpen={() => setPhase("opening")}
					onSkip={skip}
				/>
			)}
		</GuestPage>
	);
}
