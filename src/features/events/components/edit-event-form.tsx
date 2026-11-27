"use client";

import type { DesignId } from "@/features/designs/schemas/design-id";
import { updateEventAction } from "@/features/invitations/actions/event-actions";
import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import type { EventStatus } from "@/features/invitations/utils/invitations";

import { EventDetailsForm, type SaveResult } from "./event-details-form";

type EditEventFormProps = {
	eventId: string;
	status: EventStatus;
	designId: DesignId;
	details: EventDetails;
};

/** The event form for an existing event, saved in place. */
export function EditEventForm({ eventId, status, designId, details }: EditEventFormProps) {
	async function save(edited: EventDetails): Promise<SaveResult> {
		return updateEventAction(eventId, edited);
	}

	const isDraft = status === "draft";
	return (
		<EventDetailsForm
			defaultValues={details}
			designId={designId}
			submitLabel={isDraft ? "Save draft" : "Save changes"}
			savedMessage={isDraft ? "Draft saved." : "Changes saved."}
			onSave={save}
		/>
	);
}
