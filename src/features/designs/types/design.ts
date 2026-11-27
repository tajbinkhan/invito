import type { ComponentType } from "react";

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
	Ornaments: ComponentType<OrnamentsProps>;
};
