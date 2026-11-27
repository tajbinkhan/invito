"use client";

import { PublishEventButton } from "./publish-event-button";
import { publishEventAction } from "@/features/invitations/actions/event-actions";

/** The event page's Publish button, wired to the Server Action. */
export function PublishEvent({ eventId }: { eventId: string }) {
	return <PublishEventButton onPublish={() => publishEventAction(eventId)} />;
}
