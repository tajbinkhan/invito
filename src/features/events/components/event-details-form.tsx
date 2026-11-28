"use client";

import type { DefaultValues } from "react-hook-form";

import { FieldDescription, FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import {
	CardExtrasFields,
	DateTimeFields,
	RsvpFields,
	VenueFields,
	WordingFields
} from "./event-form-sections";
import { EventPreview } from "./event-preview";
import { HonoreeFields } from "./honoree-fields";
import { InviterFields } from "./inviter-fields";
import type { DesignId } from "@/features/designs/schemas/design-id";
import {
	type SaveResult,
	useEventDetailsForm
} from "@/features/events/hooks/use-event-details-form";
import type { EventDetails, EventDetailsInput } from "@/features/invitations/schemas/event-schemas";
import { useReportUnsaved } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

export type { SaveResult } from "@/features/events/hooks/use-event-details-form";

type EventDetailsFormProps = {
	defaultValues: DefaultValues<EventDetailsInput>;
	designId: DesignId;
	submitLabel: string;
	/** Saves the details; the form shows any errors it returns. */
	onSave: (details: EventDetails) => Promise<SaveResult>;
	/** Shown under the button after a save that stays on this page. */
	savedMessage?: string;
};

/**
 * The whole event form on one page, with its live card preview, for editing
 * an event. The create flow shows the same sections in steps instead.
 */
export function EventDetailsForm({
	defaultValues,
	designId,
	submitLabel,
	onSave,
	savedMessage
}: EventDetailsFormProps) {
	const { form, save, justSaved } = useEventDetailsForm({ defaultValues, onSave });
	const { control } = form;
	const eventType = defaultValues.eventType ?? "other";
	const rootError = form.formState.errors.root;
	useReportUnsaved("details", form.formState.isDirty);

	return (
		<form
			noValidate
			onSubmit={form.handleSubmit(async values => {
				const result = await save(values);
				// What was saved is the new starting point, so the form is no longer unsaved.
				if (result.ok) form.reset(form.getValues());
			})}
			className="grid gap-10 lg:grid-cols-5"
		>
			<div className="flex flex-col gap-10 lg:col-span-3">
				<WordingFields control={control} />
				<HonoreeFields control={control} eventType={eventType} />
				<DateTimeFields control={control} language={defaultValues.language} />
				<VenueFields control={control} />
				<InviterFields control={control} />
				<CardExtrasFields control={control} />
				<RsvpFields control={control} />

				<div className="flex flex-col gap-3">
					{rootError ? <FieldError errors={[rootError]} /> : null}
					<LoadingButton
						type="submit"
						size="lg"
						className="self-start"
						loading={form.formState.isSubmitting}
					>
						{submitLabel}
					</LoadingButton>
					<FieldDescription aria-live="polite">
						{justSaved && savedMessage ? savedMessage : null}
					</FieldDescription>
				</div>
			</div>

			<div className="order-first lg:order-last lg:col-span-2">
				<div className="mx-auto w-full max-w-xs lg:sticky lg:top-6 lg:max-w-none">
					<EventPreview control={control} designId={designId} />
				</div>
			</div>
		</form>
	);
}
