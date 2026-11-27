import type { ActionFailure } from "@/features/invitations/types/action-failure";

/** What deleteEventAction returns. On success the action redirects, so the browser rarely sees it. */
export type DeleteEventResult = { ok: true } | ActionFailure;
