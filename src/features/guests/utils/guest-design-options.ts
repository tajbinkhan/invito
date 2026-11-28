import { designs } from "@/features/designs/components/designs";
import { type DesignId, designIds } from "@/features/designs/schemas/design-id";
import type { GuestDesignChoice } from "@/features/invitations/schemas/guest-schemas";

export type GuestDesignOption = { value: GuestDesignChoice; label: string };

/**
 * The guest design picker's choices: the event's design first, which follows
 * the event if its design changes, then every design by name.
 */
export function guestDesignOptions(eventDesignId: DesignId): GuestDesignOption[] {
	return [
		{ value: "event", label: `Event's design (${designs[eventDesignId].name})` },
		...designIds.map(designId => ({ value: designId, label: designs[designId].name }))
	];
}
