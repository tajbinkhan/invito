"use client";

import { useState } from "react";

import type { ChooseDesignResult } from "./design-picker-form";
import { DesignSwitcher } from "./design-switcher";
import { EventDetailsForm, PublishedNotice, type SaveResult } from "./event-details-form";
import type { DesignId } from "@/features/designs/schemas/design-id";
import {
	changeDesignAction,
	updateEventAction
} from "@/features/invitations/actions/event-actions";
import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";
import type { EventStatus } from "@/features/invitations/utils/invitations";

type EditEventFormProps = {
	eventId: string;
	status: EventStatus;
	designId: DesignId;
	details: EventDetails;
};

/** The event form for an existing event, saved in place, with its design switcher. */
export function EditEventForm({ eventId, status, designId, details }: EditEventFormProps) {
	const [currentDesignId, setCurrentDesignId] = useState(designId);

	async function save(edited: EventDetails): Promise<SaveResult> {
		return updateEventAction(eventId, edited);
	}

	// The design is saved on its own, straight away; unsaved form edits stay in the form.
	async function changeDesign(next: DesignId): Promise<ChooseDesignResult> {
		const result = await changeDesignAction(eventId, next);
		if (!result.ok) return result;
		setCurrentDesignId(result.designId);
		return { ok: true };
	}

	const isDraft = status === "draft";
	return (
		<EventDetailsForm
			defaultValues={details}
			designId={currentDesignId}
			submitLabel={isDraft ? "Save draft" : "Save changes"}
			savedMessage={isDraft ? "Draft saved." : "Saved. Guests see the changes now."}
			onSave={save}
			notice={isDraft ? null : <PublishedNotice />}
			designAction={
				<DesignSwitcher
					designId={currentDesignId}
					content={buildCardContent(details)}
					eventType={details.eventType}
					onChange={changeDesign}
				/>
			}
		/>
	);
}
