"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { type DefaultValues, type FieldPath, type Mode, useForm } from "react-hook-form";

import { toEventDetailsPayload } from "@/features/events/utils/to-event-details-payload";
import {
	type EventDetails,
	type EventDetailsInput,
	eventDetailsSchema
} from "@/features/invitations/schemas/event-schemas";
import type { SaveFailure } from "@/features/invitations/types/save-event-result";

export type SaveResult = { ok: true } | SaveFailure;

type UseEventDetailsFormOptions = {
	defaultValues: DefaultValues<EventDetailsInput>;
	/** Saves the details; the form shows any errors it returns. */
	onSave: (details: EventDetails) => Promise<SaveResult>;
	mode?: Mode;
};

/**
 * The event form's state and its save, shared by the edit form and the create
 * flow. A failed save puts the server's errors on their fields and the form root.
 */
export function useEventDetailsForm({ defaultValues, onSave, mode }: UseEventDetailsFormOptions) {
	const form = useForm<EventDetailsInput, unknown, EventDetails>({
		resolver: zodResolver(eventDetailsSchema),
		defaultValues,
		mode
	});
	const [justSaved, setJustSaved] = useState(false);

	async function save(values: EventDetails): Promise<SaveResult> {
		setJustSaved(false);
		const result = await onSave(toEventDetailsPayload(values));
		if (!result.ok) {
			for (const fieldError of result.fieldErrors) {
				// The server reports paths of this same schema.
				form.setError(fieldError.path as FieldPath<EventDetailsInput>, {
					message: fieldError.message
				});
			}
			form.setError("root", { message: result.message });
			return result;
		}
		setJustSaved(true);
		return result;
	}

	return { form, save, justSaved };
}
