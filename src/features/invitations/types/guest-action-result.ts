import type { SaveFailure } from "@/features/invitations/types/save-event-result";

/** What the add and paste guest actions return. Repeated names never block adding. */
export type AddGuestsActionResult =
	{ ok: true; added: number; duplicateNames: string[] } | SaveFailure;

/** What the edit and remove guest actions return. */
export type GuestActionResult = { ok: true } | SaveFailure;
