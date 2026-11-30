import { blushFlorals } from "./blush-florals";
import { champagneLaurel } from "./champagne-laurel";
import { confetti } from "./confetti";
import { greenArch } from "./green-arch";
import { ivoryAlpona } from "./ivory-alpona";
import { jamdani } from "./jamdani";
import { lilacRing } from "./lilac-ring";
import { marigold } from "./marigold";
import { nakshiKantha } from "./nakshi-kantha";
import { navyJali } from "./navy-jali";
import { redAndGold } from "./red-and-gold";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { DesignDefinition } from "@/features/designs/types/design";

// Every design by id. Adding a design: add its id to designIds, its
// definition file next to red-and-gold.tsx, its tokens to designs.css, and an
// entry here. Callers only use <InvitationCard designId content />.
export const designs: Record<DesignId, DesignDefinition> = {
	"red-and-gold": redAndGold,
	"green-arch": greenArch,
	"ivory-alpona": ivoryAlpona,
	"navy-jali": navyJali,
	jamdani,
	"nakshi-kantha": nakshiKantha,
	"blush-florals": blushFlorals,
	marigold,
	confetti,
	"champagne-laurel": champagneLaurel,
	"lilac-ring": lilacRing
};
