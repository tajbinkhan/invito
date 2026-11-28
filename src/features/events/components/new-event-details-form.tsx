"use client";

import { ArrowLeft01Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import type { Control, DefaultValues, FieldErrors } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from "@/components/ui/dialog";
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
import { designs } from "@/features/designs/components/designs";
import type { DesignId } from "@/features/designs/schemas/design-id";
import {
	type SaveResult,
	useEventDetailsForm
} from "@/features/events/hooks/use-event-details-form";
import {
	type EventFormStepId,
	eventFormStepFields,
	eventFormStepIds,
	eventFormStepOfPath
} from "@/features/events/utils/event-form-steps";
import type { EventDetails, EventDetailsInput } from "@/features/invitations/schemas/event-schemas";

type NewEventDetailsFormProps = {
	defaultValues: DefaultValues<EventDetailsInput>;
	designId: DesignId;
	/** The shown step, an index into eventFormStepIds. */
	stepIndex: number;
	onStepChange: (stepIndex: number) => void;
	/** Leaves the first step, with the values typed so far. */
	onBack: (values: EventDetailsInput) => void;
	/** Called with the values typed so far when the form goes away, such as on the browser's Back. */
	onLeave?: (values: EventDetailsInput) => void;
	submitLabel: string;
	onSave: (details: EventDetails) => Promise<SaveResult>;
	/**
	 * The design switcher. It sits beside the form, not in it: its dialog has a
	 * form of its own that must not submit this one.
	 */
	designAction?: ReactNode;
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
	onSave,
	onLeave,
	designAction
}: NewEventDetailsFormProps) {
	const [peekOpen, setPeekOpen] = useState(false);
	// Errors show once a field is left, and clear as the host fixes them.
	const { form, save } = useEventDetailsForm({ defaultValues, onSave, mode: "onTouched" });
	const { control } = form;
	// Hand the typed values back when the form unmounts, so they are not lost.
	const leave = useRef(onLeave);
	useEffect(() => {
		leave.current = onLeave;
	});
	useEffect(() => () => leave.current?.(form.getValues()), [form]);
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

	const designName = `${designs[designId].name} design`;

	return (
		<div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
			<form noValidate onSubmit={onSubmit} className="flex min-w-0 flex-col gap-5">
				{/* Below lg the card is not beside the form, so a sticky bar opens it. */}
				<div className="bg-card shadow-soft sticky top-16 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border px-3 py-2.5 lg:hidden">
					<p className="text-muted-foreground text-small me-auto max-sm:basis-full">{designName}</p>
					<Button type="button" variant="outline" size="sm" onClick={() => setPeekOpen(true)}>
						<HugeiconsIcon icon={ViewIcon} strokeWidth={2} data-icon="inline-start" />
						See your card
					</Button>
				</div>
				<div className="bg-card flex flex-col gap-6 rounded-2xl border p-4 sm:p-6">
					<StepFields
						stepId={stepId}
						control={control}
						eventType={defaultValues.eventType ?? "other"}
						language={defaultValues.language}
					/>
				</div>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<div className="flex flex-wrap items-center gap-3 border-t pt-5">
					<Button type="button" variant="ghost" disabled={isSubmitting} onClick={goBack}>
						<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
						Back
					</Button>
					<span className="grow" />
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
				{isLastStep ? (
					<p className="text-muted-foreground text-small text-end">
						Saving makes a draft. You add guests and publish from the event page.
					</p>
				) : null}
			</form>

			<aside aria-label="Your card" className="hidden flex-col gap-3 lg:sticky lg:top-21 lg:flex">
				<div className="flex items-center justify-between gap-3">
					<h2 className="text-sm font-semibold">Your card</h2>
					{designAction}
				</div>
				<EventPreview control={control} designId={designId} />
				<p className="text-muted-foreground text-small">
					{designName}. The card updates as you type.
				</p>
			</aside>

			<Dialog open={peekOpen} onOpenChange={setPeekOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Your card</DialogTitle>
						<DialogDescription>
							{designName}. This is how it looks with what you have typed so far.
						</DialogDescription>
					</DialogHeader>
					<div className="mx-auto w-full max-w-90">
						<EventPreview control={control} designId={designId} />
					</div>
					<div className="flex flex-wrap justify-end gap-3">
						{designAction}
						<Button type="button" onClick={() => setPeekOpen(false)}>
							Back to editing
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
