"use client";

import type { FormEvent } from "react";
import type { Control, DefaultValues, FieldErrors } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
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
import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { EventType } from "@/features/card-content/types/event-type";
import type { DesignId } from "@/features/designs/schemas/design-id";
import { type SaveResult, useEventDetailsForm } from "@/features/events/hooks/use-event-details-form";
import {
	type EventFormStepId,
	eventFormStepFields,
	eventFormStepIds,
	eventFormStepOfPath
} from "@/features/events/utils/event-form-steps";
import type {
	EventDetails,
	EventDetailsInput
} from "@/features/invitations/schemas/event-schemas";

type NewEventDetailsFormProps = {
	defaultValues: DefaultValues<EventDetailsInput>;
	designId: DesignId;
	/** The shown step, an index into eventFormStepIds. */
	stepIndex: number;
	onStepChange: (stepIndex: number) => void;
	/** Leaves the first step, with the values typed so far. */
	onBack: (values: EventDetailsInput) => void;
	submitLabel: string;
	onSave: (details: EventDetails) => Promise<SaveResult>;
};

type StepFieldsProps = {
	stepId: EventFormStepId;
	control: Control<EventDetailsInput>;
	eventType: EventType;
	language: EventLanguage | undefined;
};

function StepFields({ stepId, control, eventType, language }: StepFieldsProps) {
	switch (stepId) {
		case "wording":
			return (
				<>
					<WordingFields control={control} />
					<HonoreeFields control={control} eventType={eventType} />
				</>
			);
		case "when-where":
			return (
				<>
					<DateTimeFields control={control} language={language} />
					<VenueFields control={control} />
				</>
			);
		case "inviters":
			return <InviterFields control={control} />;
		case "extras":
			return (
				<>
					<CardExtrasFields control={control} />
					<RsvpFields control={control} />
				</>
			);
	}
}

/** The first step, in form order, that has an error on one of these paths. -1 when none does. */
function firstStepWithError(paths: readonly string[]): number {
	const steps = paths.map(eventFormStepOfPath).filter(index => index >= 0);
	return steps.length > 0 ? Math.min(...steps) : -1;
}

/**
 * The event form in steps, with its live card preview, for a new event. Each
 * step is checked before the next one; the last step saves the draft.
 */
export function NewEventDetailsForm({
	defaultValues,
	designId,
	stepIndex,
	onStepChange,
	onBack,
	submitLabel,
	onSave
}: NewEventDetailsFormProps) {
	// Errors show once a field is left, and clear as the host fixes them.
	const { form, save } = useEventDetailsForm({ defaultValues, onSave, mode: "onTouched" });
	const { control } = form;
	const stepId = eventFormStepIds[stepIndex];
	const isLastStep = stepIndex === eventFormStepIds.length - 1;
	const isSubmitting = form.formState.isSubmitting;
	const rootError = form.formState.errors.root;

	function showStepWithError(paths: readonly string[]) {
		const index = firstStepWithError(paths);
		if (index >= 0 && index !== stepIndex) onStepChange(index);
	}

	async function continueToNextStep() {
		const valid = await form.trigger(eventFormStepFields(stepId), { shouldFocus: true });
		if (valid) onStepChange(stepIndex + 1);
	}

	async function saveDraft(values: EventDetails) {
		const result = await save(values);
		if (!result.ok) showStepWithError(result.fieldErrors.map(fieldError => fieldError.path));
	}

	function onInvalid(errors: FieldErrors<EventDetailsInput>) {
		showStepWithError(Object.keys(errors));
	}

	function onSubmit(event: FormEvent<HTMLFormElement>) {
		// Enter in a field submits the form; before the last step it means Continue.
		if (isLastStep) {
			void form.handleSubmit(saveDraft, onInvalid)(event);
			return;
		}
		event.preventDefault();
		void continueToNextStep();
	}

	function goBack() {
		if (stepIndex === 0) {
			onBack(form.getValues());
			return;
		}
		onStepChange(stepIndex - 1);
	}

	return (
		<form noValidate onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-5">
			<div className="flex flex-col gap-10 lg:col-span-3">
				<StepFields
					stepId={stepId}
					control={control}
					eventType={defaultValues.eventType ?? "other"}
					language={defaultValues.language}
				/>

				<div className="flex flex-col gap-3">
					{rootError ? <FieldError errors={[rootError]} /> : null}
					<div className="flex flex-wrap items-center gap-3">
						<Button
							type="button"
							variant="outline"
							size="lg"
							disabled={isSubmitting}
							onClick={goBack}
						>
							Back
						</Button>
						{isLastStep ? (
							<LoadingButton type="submit" size="lg" loading={isSubmitting}>
								{submitLabel}
							</LoadingButton>
						) : (
							<Button type="submit" size="lg">
								Continue
							</Button>
						)}
					</div>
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
