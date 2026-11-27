import type { ActionFailure } from "@/features/invitations/types/action-failure";

/** What publishEventAction returns. */
export type PublishEventResult = { ok: true } | ActionFailure;
