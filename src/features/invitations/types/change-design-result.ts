import type { DesignId } from "@/features/designs/schemas/design-id";
import type { ActionFailure } from "@/features/invitations/types/action-failure";

/** What changeDesignAction returns. */
export type ChangeDesignResult = { ok: true; designId: DesignId } | ActionFailure;
