"use client";

import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { eventTypeNames } from "@/features/card-content/types/event-type";
import { defaultDesignId } from "@/features/designs/schemas/design-id";
import type { EventStartValues } from "@/features/events/schemas/event-start-schema";
import { newEventDetails } from "@/features/events/utils/new-event-details";
import { createDraftEventAction } from "@/features/invitations/actions/event-actions";
import type { EventDetails } from "@/features/invitations/schemas/event-schemas";

import { EventDetailsForm, type SaveResult } from "./event-details-form";
import { EventStartForm } from "./event-start-form";

// The create flow's steps, in order. The design step (#5) goes between
// "start" and "details": add it here, add its case to Step, and pass the
// chosen design id on to the details step instead of defaultDesignId.
const steps = [
	{ name: "start", title: "Event type and language" },
	{ name: "details", title: "Details" }
] as const;

type Step = { name: "start" } | { name: "details"; start: EventStartValues };

function StepHeading({ step }: { step: Step["name"] }) {
	const index = steps.findIndex(entry => entry.name === step);
	return (
		<p className="text-sm text-muted-foreground">
			Step {index + 1} of {steps.length}: {steps[index].title}
		</p>
	);
}

/** Create an event: choose its type and language, then fill in the details and save a draft. */
export function CreateEventFlow() {
	const router = useRouter();
	const [step, setStep] = useState<Step>({ name: "start" });

	async function saveDraft(details: EventDetails): Promise<SaveResult> {
		const result = await createDraftEventAction(details);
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
				<EventStartForm onStart={start => setStep({ name: "details", start })} />
			) : (
				<div className="flex flex-col gap-6">
					<Button
						type="button"
						variant="ghost"
						className="self-start"
						onClick={() => setStep({ name: "start" })}
					>
						<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
						Change event type or language
					</Button>
					<EventDetailsForm
						key={`${step.start.eventType}-${step.start.language}`}
						defaultValues={newEventDetails(step.start.eventType, step.start.language)}
						designId={defaultDesignId}
						submitLabel="Save draft"
						onSave={saveDraft}
					/>
				</div>
			)}
		</div>
	);
}
