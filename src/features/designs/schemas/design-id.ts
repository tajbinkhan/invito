import { z } from "zod";

// Every design a host can pick. Adding a design: add its id here, then its
// definition in src/features/designs/components/designs.tsx. Stored as text in
// event.design_id, so no migration is needed.
export const designIds = ["red-and-gold"] as const;

export type DesignId = (typeof designIds)[number];

export const defaultDesignId: DesignId = "red-and-gold";

export const designIdSchema = z.enum(designIds);
