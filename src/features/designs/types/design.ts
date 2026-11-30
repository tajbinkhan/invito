import type { ComponentType } from "react";

import type { EventType } from "@/features/card-content/types/event-type";
import type { DesignId } from "@/features/designs/schemas/design-id";

export type OrnamentsProps = {
	/**
	 * Unique per card on the page. Prefix every SVG id (gradients, patterns,
	 * masks, reused groups) with it, so several cards can share a page.
	 */
	idPrefix: string;
};

/**
 * One design. The shared card body draws the content; a design adds its
 * ornaments (JSX SVG, no dangerouslySetInnerHTML) and a CSS class in card.css
 * that sets its colours and content insets.
 */
export type DesignDefinition = {
	id: DesignId;
	/** Shown in the design picker. */
	name: string;
	/** Class on the card element; define it in a design stylesheet. */
	className: string;
	/**
	 * The event types this design was made for. The design picker shows these
	 * designs first for those types; every design stays available to every type.
	 */
	suits: readonly EventType[];
	Ornaments: ComponentType<OrnamentsProps>;
};
