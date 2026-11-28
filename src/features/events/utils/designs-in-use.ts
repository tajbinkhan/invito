import type { DesignId } from "@/features/designs/schemas/design-id";

/**
 * Every design the event's guests see: the event's own first, then each
 * guest's own design in the order the guests were added, once each.
 */
export function designsInUse(
	eventDesignId: DesignId,
	guests: readonly { designId: DesignId | null }[]
): DesignId[] {
	const used = new Set<DesignId>([eventDesignId]);
	for (const entry of guests) {
		if (entry.designId) used.add(entry.designId);
	}
	return [...used];
}
