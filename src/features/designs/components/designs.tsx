import type { DesignId } from "@/features/designs/schemas/design-id";
import type { DesignDefinition } from "@/features/designs/types/design";

import { redAndGold } from "./red-and-gold";

// Every design by id. Adding a design: add its id to designIds, its
// definition file next to red-and-gold.tsx, its tokens to designs.css, and an
// entry here. Callers only use <InvitationCard designId content />.
export const designs: Record<DesignId, DesignDefinition> = {
	"red-and-gold": redAndGold
};
