import type { EventType } from "@/features/card-content/types/event-type";
import { designs } from "@/features/designs/components/designs";
import { type DesignId, designIds } from "@/features/designs/schemas/design-id";

export type DesignsForEventType = {
	/** Designs made for this event type, in picker order. */
	suggested: DesignId[];
	/** Every other design, in picker order. */
	others: DesignId[];
};

/** Splits the designs into those made for the event type and the rest. */
export function designsForEventType(eventType: EventType): DesignsForEventType {
	const suggested = designIds.filter(designId => designs[designId].suits.includes(eventType));
	const others = designIds.filter(designId => !suggested.includes(designId));
	return { suggested, others };
}
