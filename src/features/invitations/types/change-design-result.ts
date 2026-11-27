import type { DesignId } from "@/features/designs/schemas/design-id";

/** What changeDesignAction returns. */
export type ChangeDesignResult = { ok: true; designId: DesignId } | { ok: false; message: string };
