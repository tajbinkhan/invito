import { z } from "zod";

import { designIdSchema } from "@/features/designs/schemas/design-id";

/** The design picker's one field. The server checks the id with designIdSchema too. */
export const designChoiceSchema = z.object({ designId: designIdSchema });

export type DesignChoiceInput = z.input<typeof designChoiceSchema>;
export type DesignChoice = z.output<typeof designChoiceSchema>;
