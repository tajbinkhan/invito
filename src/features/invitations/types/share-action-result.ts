import type { SaveFailure } from "@/features/invitations/types/save-event-result";

/** What saving the share message returns. */
export type SaveShareMessageResult = { ok: true } | SaveFailure;

/** What marking a guest's invitation sent returns. */
export type MarkSentResult = { ok: true } | { ok: false; message: string };
