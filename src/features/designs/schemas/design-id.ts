import { z } from "zod";

// Every design a host can pick, in the order the design picker shows them.
// Adding a design: add its id here, then its definition in
// src/features/designs/components/designs.tsx. Stored as text in
// event.design_id, so no migration is needed.
export const designIds = [
	"red-and-gold",
	"green-arch",
	"ivory-alpona",
	"navy-jali",
	"jamdani",
	"nakshi-kantha",
	"blush-florals",
	"marigold",
	"confetti",
	"champagne-laurel",
	"lilac-ring"
] as const;

export type DesignId = (typeof designIds)[number];

export const defaultDesignId: DesignId = "red-and-gold";

export const designIdSchema = z.enum(designIds, { error: "Pick a design" });
