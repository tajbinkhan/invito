import type { ActionFailure } from "@/features/invitations/types/action-failure";
import type { SaveFailure } from "@/features/invitations/types/save-event-result";

/** What saving the share message or the reminder returns. */
export type SaveShareMessageResult = { ok: true } | SaveFailure;

/** What marking a guest's invitation sent returns. */
export type MarkSentResult = { ok: true } | ActionFailure;

/** What marking a guest reminded returns. */
export type MarkRemindedResult = { ok: true } | ActionFailure;
