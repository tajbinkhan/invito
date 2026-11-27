import type { ActionFailure } from "@/features/invitations/types/action-failure";

/** An error the server found on one form field, by its form path ("venueName", "inviters.0.name"). */
export type ServerFieldError = { path: string; message: string };

export type SaveFailure = ActionFailure & { fieldErrors: ServerFieldError[] };

/** What the event Server Actions return. */
export type SaveEventResult = { ok: true; eventId: string } | SaveFailure;
