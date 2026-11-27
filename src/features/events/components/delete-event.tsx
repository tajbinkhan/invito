"use client";

import { DeleteEventButton } from "./delete-event-button";
import { deleteEventAction } from "@/features/invitations/actions/event-actions";

/** The event page's Delete button, wired to the Server Action. */
export function DeleteEvent({ eventId }: { eventId: string }) {
	return <DeleteEventButton onDelete={() => deleteEventAction(eventId)} />;
}
