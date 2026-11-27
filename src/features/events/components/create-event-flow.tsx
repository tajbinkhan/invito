"use client";

import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { DesignPickerForm } from "./design-picker-form";
import { DesignSwitcher } from "./design-switcher";
import { EventDetailsForm, type SaveResult } from "./event-details-form";
import { EventStartForm } from "./event-start-form";
import { eventTypeNames } from "@/features/card-content/types/event-type";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { EventStartValues } from "@/features/events/schemas/event-start-schema";
import { newEventDetails } from "@/features/events/utils/new-event-details";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { createDraftEventAction } from "@/features/invitations/actions/event-actions";
import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

// The create flow's steps, in order. Saving the draft is the details step's
// submit button.
const steps = [
	{ name: "start", title: "Event type and language" },
	{ name: "design", title: "Design" },
	{ name: "details", title: "Details" }
] as const;

type Step =
	| { name: "start" }
	| { name: "design"; start: EventStartValues; designId?: DesignId }
	| { name: "details"; start: EventStartValues; designId: DesignId };

function StepHeading({ step }: { step: Step["name"] }) {
	const index = steps.findIndex(entry => entry.name === step);
	return (
		<p className="text-muted-foreground text-sm">
			Step {index + 1} of {steps.length}: {steps[index].title}
		</p>
	);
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
 * Create an event: choose its type and language, pick a design, then fill in
 * the details and save a draft.
 */
export function CreateEventFlow() {
	const router = useRouter();
	const [step, setStep] = useState<Step>({ name: "start" });

	async function saveDraft(designId: DesignId, details: EventDetails): Promise<SaveResult> {
		const result = await createDraftEventAction(details, designId);
		if (result.ok) {
			router.push(`/events/${result.eventId}`);
		}
		return result;
	}

	return (
		<div className="flex flex-col gap-8">
			<header className="flex flex-col gap-1">
				<StepHeading step={step.name} />
				<h1 className="font-heading text-2xl font-semibold">
					{step.name === "start"
						? "New event"
						: `New ${eventTypeNames[step.start.eventType].toLowerCase()} event`}
				</h1>
			</header>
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
						onChoose={designId => setStep({ name: "details", start: step.start, designId })}
					/>
				</div>
			) : null}
			{step.name === "details" ? (
				<div className="flex flex-col gap-6">
					<BackButton
						label="Change event type or language"
						onClick={() => setStep({ name: "start" })}
					/>
					{/* Outside the details form: the dialog's own form must not submit it. */}
					<DesignSwitcher
						designId={step.designId}
						content={buildCardContent(
							sampleEventDetails(step.start.eventType, step.start.language)
						)}
						onChange={designId => setStep({ ...step, designId })}
					/>
					<EventDetailsForm
						key={`${step.start.eventType}-${step.start.language}`}
						defaultValues={newEventDetails(step.start.eventType, step.start.language)}
						designId={step.designId}
						submitLabel="Save draft"
						onSave={details => saveDraft(step.designId, details)}
					/>
				</div>
			) : null}
		</div>
	);
}
