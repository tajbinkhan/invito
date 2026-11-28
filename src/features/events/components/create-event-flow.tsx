"use client";

import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { DefaultValues } from "react-hook-form";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";

import { DesignPickerForm } from "./design-picker-form";
import { DesignSwitcher } from "./design-switcher";
import type { SaveResult } from "./event-details-form";
import { EventStartForm } from "./event-start-form";
import { NewEventDetailsForm } from "./new-event-details-form";
import { type EventType, eventTypeNames } from "@/features/card-content/types/event-type";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { EventStartValues } from "@/features/events/schemas/event-start-schema";
import { eventFormStepIds, eventFormStepTitle } from "@/features/events/utils/event-form-steps";
import { newEventDetails } from "@/features/events/utils/new-event-details";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { createDraftEventAction } from "@/features/invitations/actions/event-actions";
import type { EventDetails, EventDetailsInput } from "@/features/invitations/schemas/event-schemas";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

// The details the host typed, kept while they step back to the design.
type DraftDetails = DefaultValues<EventDetailsInput>;

type Step =
	| { name: "start" }
	| { name: "design"; start: EventStartValues; designId?: DesignId; details?: DraftDetails }
	| {
			name: "details";
			start: EventStartValues;
			designId: DesignId;
			details?: DraftDetails;
			/** An index into eventFormStepIds. */
			detailsStep: number;
	  };

// The type and language step and the design step come before the details steps.
const stepsBeforeDetails = 2;
const totalSteps = stepsBeforeDetails + eventFormStepIds.length;

/** The step's number in the whole flow, from 1, and its title. */
function stepLabel(step: Step): { number: number; title: string } {
	if (step.name === "start") return { number: 1, title: "Event type and language" };
	if (step.name === "design") return { number: 2, title: "Design" };
	return {
		number: stepsBeforeDetails + step.detailsStep + 1,
		title: eventFormStepTitle(eventFormStepIds[step.detailsStep], step.start.eventType)
	};
}

function flowHeading(eventType: EventType | undefined): string {
	return eventType ? `New ${eventTypeNames[eventType].toLowerCase()} event` : "New event";
}

function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
	return (
		<Button type="button" variant="ghost" className="self-start" onClick={onClick}>
			<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
			{label}
		</Button>
	);
}

/**
 * Create an event in steps: choose its type and language, pick a design, then
 * fill in the details a few sections at a time and save a draft.
 */
export function CreateEventFlow() {
	const router = useRouter();
	const [step, setStep] = useState<Step>({ name: "start" });
	const label = stepLabel(step);
	const headerRef = useRef<HTMLElement>(null);
	const shownStepNumber = useRef(label.number);

	// Move focus to the new step's heading, so the next field is one Tab away
	// and screen readers announce the step.
	useEffect(() => {
		if (shownStepNumber.current === label.number) return;
		shownStepNumber.current = label.number;
		headerRef.current?.focus();
		headerRef.current?.scrollIntoView({ block: "nearest" });
	}, [label.number]);

	async function saveDraft(designId: DesignId, details: EventDetails): Promise<SaveResult> {
		const result = await createDraftEventAction(details, designId);
		if (result.ok) {
			router.push(`/events/${result.eventId}`);
		}
		return result;
	}

	return (
		<div className="flex flex-col gap-8">
			<header ref={headerRef} tabIndex={-1} className="flex flex-col gap-1 outline-none">
				<p className="text-gold-foreground text-xs font-bold tracking-widest uppercase">
					Step {label.number} of {totalSteps}: {label.title}
				</p>
				<h1 className="font-heading text-4xl font-medium">
					{flowHeading(step.name === "start" ? undefined : step.start.eventType)}
				</h1>
			</header>
			{/* The step line above says the same in words; these bars (one per step, six) are a picture of it. */}
			<ol aria-hidden="true" className="grid grid-cols-6 gap-1.5">
				{Array.from({ length: totalSteps }, (_, index) => (
					<li
						key={index}
						className={cn(
							"h-1 rounded-full",
							index + 1 < label.number
								? "bg-gold"
								: index + 1 === label.number
									? "bg-primary"
									: "bg-border"
						)}
					/>
				))}
			</ol>
			{step.name === "start" ? (
				<EventStartForm onStart={start => setStep({ name: "design", start })} />
			) : null}
			{step.name === "design" ? (
				<div className="flex flex-col gap-6">
					<BackButton
						label="Change event type or language"
						onClick={() => setStep({ name: "start" })}
					/>
					<DesignPickerForm
						content={buildCardContent(
							sampleEventDetails(step.start.eventType, step.start.language)
						)}
						currentDesignId={step.designId}
						submitLabel="Continue"
						onChoose={designId =>
							setStep({
								name: "details",
								start: step.start,
								designId,
								details: step.details,
								detailsStep: 0
							})
						}
					/>
				</div>
			) : null}
			{step.name === "details" ? (
				<div className="flex flex-col gap-6">
					{/* Outside the details form: the dialog's own form must not submit it. */}
					<DesignSwitcher
						designId={step.designId}
						content={buildCardContent(
							sampleEventDetails(step.start.eventType, step.start.language)
						)}
						onChange={designId => setStep({ ...step, designId })}
					/>
					<NewEventDetailsForm
						key={`${step.start.eventType}-${step.start.language}`}
						defaultValues={
							step.details ?? newEventDetails(step.start.eventType, step.start.language)
						}
						designId={step.designId}
						stepIndex={step.detailsStep}
						onStepChange={detailsStep => setStep({ ...step, detailsStep })}
						onBack={details =>
							setStep({
								name: "design",
								start: step.start,
								designId: step.designId,
								details
							})
						}
						submitLabel="Save draft"
						onSave={details => saveDraft(step.designId, details)}
					/>
				</div>
			) : null}
		</div>
	);
}
