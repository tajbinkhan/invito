"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { DefaultValues } from "react-hook-form";

import { cn } from "@/lib/utils";

import { DesignPickerForm } from "./design-picker-form";
import { DesignSwitcher } from "./design-switcher";
import type { SaveResult } from "./event-details-form";
import { EventStartForm } from "./event-start-form";
import { NewEventDetailsForm } from "./new-event-details-form";
import { type EventType, eventTypeNames } from "@/features/card-content/types/event-type";
import type { DesignId } from "@/features/designs/schemas/design-id";
import { useStepHistory } from "@/features/events/hooks/use-step-history";
import type { EventStartValues } from "@/features/events/schemas/event-start-schema";
import { eventFormStepIds, eventFormStepTitle } from "@/features/events/utils/event-form-steps";
import { newEventDetails } from "@/features/events/utils/new-event-details";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { createDraftEventAction } from "@/features/invitations/actions/event-actions";
import type { EventDetails, EventDetailsInput } from "@/features/invitations/schemas/event-schemas";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";
import { useReportUnsaved } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

type Step =
	| { name: "start" }
	| { name: "design"; start: EventStartValues; designId?: DesignId }
	| {
			name: "details";
			start: EventStartValues;
			designId: DesignId;
			/** An index into eventFormStepIds. */
			detailsStep: number;
	  };

// The type and language step and the design step come before the details steps.
const stepsBeforeDetails = 2;
const totalSteps = stepsBeforeDetails + eventFormStepIds.length;

/** The step's number in the whole flow, from 1. */
function stepNumber(step: Step): number {
	if (step.name === "start") return 1;
	if (step.name === "design") return 2;
	return stepsBeforeDetails + step.detailsStep + 1;
}

/** Every step's title in order, for the step bars. */
function stepTitles(eventType: EventType | undefined): string[] {
	return [
		"Event type and language",
		"Design",
		...eventFormStepIds.map(id => eventFormStepTitle(id, eventType ?? "wedding"))
	];
}

function flowHeading(eventType: EventType | undefined): string {
	return eventType ? `New ${eventTypeNames[eventType].toLowerCase()} event` : "New event";
}

/** One bar per step: gold when done, maroon for the current one, with its title beside wide screens. */
function StepBars({ current, titles }: { current: number; titles: string[] }) {
	return (
		<ol aria-label="Steps" className="grid grid-cols-6 gap-1.5">
			{titles.map((title, index) => {
				const number = index + 1;
				const state = number < current ? "done" : number === current ? "now" : "todo";
				return (
					<li
						key={title}
						aria-current={state === "now" ? "step" : undefined}
						className={cn(
							"text-muted-foreground flex min-w-0 flex-col gap-1.5 text-xs font-semibold",
							state === "now" && "text-foreground"
						)}
					>
						<span
							aria-hidden="true"
							className={cn(
								"h-1 rounded-full",
								state === "done" ? "bg-gold" : state === "now" ? "bg-primary" : "bg-border"
							)}
						/>
						<span className="truncate max-sm:sr-only">{title}</span>
						<span className="sr-only">
							{state === "done" ? ", done" : state === "todo" ? ", to do" : ""}
						</span>
					</li>
				);
			})}
		</ol>
	);
}

/**
 * Create an event in steps: choose its type and language, pick a design, then
 * fill in the details a few sections at a time and save a draft. Each step is
 * a history entry, so the browser's Back button returns to the one before.
 */
export function CreateEventFlow() {
	const router = useRouter();
	const { step, go, replace } = useStepHistory<Step>({ name: "start" });
	// The details typed so far, kept while the host steps back to the design or further.
	const [typedDetails, setTypedDetails] = useState<DefaultValues<EventDetailsInput> | null>(null);
	const number = stepNumber(step);
	const eventType = step.name === "start" ? undefined : step.start.eventType;
	const titles = stepTitles(eventType);
	const headerRef = useRef<HTMLElement>(null);
	const shownStepNumber = useRef(number);
	// Once the host has chosen a type, leaving the page loses their choices.
	useReportUnsaved("new-event", step.name !== "start");

	// Move focus to the new step's heading, so the next field is one Tab away
	// and screen readers announce the step.
	useEffect(() => {
		if (shownStepNumber.current === number) return;
		shownStepNumber.current = number;
		headerRef.current?.focus();
		headerRef.current?.scrollIntoView({ block: "nearest" });
	}, [number]);

	async function saveDraft(designId: DesignId, details: EventDetails): Promise<SaveResult> {
		const result = await createDraftEventAction(details, designId);
		if (result.ok) {
			setTypedDetails(null);
			router.push(`/events/${result.eventId}`);
		}
		return result;
	}

	function sampleContent(start: EventStartValues) {
		return buildCardContent(sampleEventDetails(start.eventType, start.language));
	}

	return (
		<div className="flex flex-col gap-6">
			<header ref={headerRef} tabIndex={-1} className="flex flex-col gap-1 outline-none">
				<p className="text-gold-foreground text-xs font-bold tracking-widest uppercase">
					Step {number} of {totalSteps}: {titles[number - 1]}
				</p>
				<h1 className="font-heading text-4xl leading-tight font-medium">
					{flowHeading(eventType)}
				</h1>
			</header>
			<StepBars current={number} titles={titles} />

			{step.name === "start" ? (
				<EventStartForm
					onStart={start => {
						setTypedDetails(null);
						go({ name: "design", start });
					}}
				/>
			) : null}

			{step.name === "design" ? (
				<DesignPickerForm
					content={sampleContent(step.start)}
					eventType={step.start.eventType}
					currentDesignId={step.designId}
					submitLabel="Continue"
					onBack={() => window.history.back()}
					onChoose={designId => {
						replace({ ...step, designId });
						go({ name: "details", start: step.start, designId, detailsStep: 0 });
					}}
				/>
			) : null}

			{step.name === "details" ? (
				<NewEventDetailsForm
					key={`${step.start.eventType}-${step.start.language}`}
					defaultValues={typedDetails ?? newEventDetails(step.start.eventType, step.start.language)}
					designId={step.designId}
					stepIndex={step.detailsStep}
					onStepChange={detailsStep =>
						// One step back is the entry before this one; anything else is a new entry.
						detailsStep === step.detailsStep - 1
							? window.history.back()
							: go({ ...step, detailsStep })
					}
					onBack={details => {
						setTypedDetails(details);
						window.history.back();
					}}
					onLeave={details => {
						setTypedDetails(details);
					}}
					submitLabel="Save draft"
					onSave={details => saveDraft(step.designId, details)}
					designAction={
						<DesignSwitcher
							designId={step.designId}
							content={sampleContent(step.start)}
							eventType={step.start.eventType}
							onChange={designId => replace({ ...step, designId })}
						/>
					}
				/>
			) : null}
		</div>
	);
}
