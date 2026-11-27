"use client";

import "./card.css";
import "./designs.css";

import { useEffect, useId, useRef } from "react";

import type { CardContent } from "@/features/card-content/types/card-content";
import type { DesignId } from "@/features/designs/schemas/design-id";
import { cardFontVariables } from "@/features/designs/utils/card-fonts";
import { cn } from "@/lib/utils";

import { CardBody } from "./card-body";
import { designs } from "./designs";

const cardWidth = 480;
// The reference shrinks text by 2% steps down to 80%. The event form allows
// longer text than the reference card, so this goes a little lower.
const shrinkStep = 0.02;
const smallestTextScale = 0.7;

export type InvitationCardProps = {
	designId: DesignId;
	content: CardContent;
	className?: string;
};

// Lowers --ic-k until the content fits its box, or the floor is reached.
function shrinkToFit(box: HTMLElement) {
	let scale = 1;
	box.style.setProperty("--ic-k", "1");
	while (box.scrollHeight > box.clientHeight + 1 && scale > smallestTextScale) {
		scale = Math.max(smallestTextScale, scale - shrinkStep);
		box.style.setProperty("--ic-k", scale.toFixed(2));
	}
}

/**
 * An event's card in one design, drawn at a fixed 5:7 size and scaled to the
 * width of its container. The design picker, the event form's live preview,
 * the host's Preview tab and the guest page all render this.
 */
export function InvitationCard({ designId, content, className }: InvitationCardProps) {
	const design = designs[designId];
	const idPrefix = `ic${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	const frameRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const frame = frameRef.current;
		if (!frame) return;
		const observer = new ResizeObserver(([entry]) => {
			frame.style.setProperty("--ic-scale", String(entry.contentRect.width / cardWidth));
		});
		observer.observe(frame);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		const box = contentRef.current;
		if (!box) return;
		shrinkToFit(box);
		// Web fonts change the text's size once they load; fit again then.
		let cancelled = false;
		void document.fonts?.ready.then(() => {
			if (!cancelled) shrinkToFit(box);
		});
		return () => {
			cancelled = true;
		};
	}, [content, designId]);

	const { Ornaments } = design;
	return (
		<div ref={frameRef} className={cn("ic-frame", className)}>
			<article
				className={cn("ic-card", design.className, cardFontVariables)}
				lang={content.language}
				aria-label={content.title || design.name}
			>
				<Ornaments idPrefix={idPrefix} />
				<div ref={contentRef} className="ic-content">
					<CardBody content={content} />
				</div>
			</article>
		</div>
	);
}
