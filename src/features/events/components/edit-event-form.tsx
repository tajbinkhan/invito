"use client";

import { useState } from "react";

import type { ChooseDesignResult } from "./design-picker-form";
import { DesignSwitcher } from "./design-switcher";
import { EventDetailsForm, type SaveResult } from "./event-details-form";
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
		<div className="flex flex-col gap-6">
			{/* Outside the details form: the dialog's own form must not submit it. */}
			<DesignSwitcher
				designId={currentDesignId}
				content={buildCardContent(details)}
				onChange={changeDesign}
			/>
			<EventDetailsForm
				defaultValues={details}
				designId={currentDesignId}
				submitLabel={isDraft ? "Save draft" : "Save changes"}
				savedMessage={isDraft ? "Draft saved." : "Changes saved."}
				onSave={save}
			/>
		</div>
	);
}
