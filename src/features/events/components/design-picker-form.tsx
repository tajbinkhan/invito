"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSet,
	FieldTitle
} from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import type { CardContent } from "@/features/card-content/types/card-content";
import { type EventType, eventTypeNames } from "@/features/card-content/types/event-type";
import { designs } from "@/features/designs/components/designs";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import type { DesignId } from "@/features/designs/schemas/design-id";
import { designsForEventType } from "@/features/designs/utils/designs-for-event-type";
import {
	type DesignChoice,
	type DesignChoiceInput,
	designChoiceSchema
} from "@/features/events/schemas/design-choice-schema";
import type { ActionFailure } from "@/features/invitations/types/action-failure";

export type ChooseDesignResult = { ok: true } | ActionFailure;

type DesignPickerFormProps = {
	/** What every design is filled with: sample content, or the event's own. */
	content: CardContent;
	/** Designs made for this event type are shown first. */
	eventType: EventType;
	/** Picked at the start; none when the host has not chosen yet. */
	currentDesignId?: DesignId;
	submitLabel: string;
	onChoose: (designId: DesignId) => Promise<ChooseDesignResult> | void;
	/** Shows a Back button before the submit button. */
	onBack?: () => void;
};

/**
 * Every design, each drawn with the same content, to pick one from. Designs
 * made for the event type come first, under their own heading.
 */
export function DesignPickerForm({
	content,
	eventType,
	currentDesignId,
	submitLabel,
	onChoose,
	onBack
}: DesignPickerFormProps) {
	const form = useForm<DesignChoiceInput, unknown, DesignChoice>({
		resolver: zodResolver(designChoiceSchema),
		defaultValues: currentDesignId ? { designId: currentDesignId } : {}
	});

	async function onSubmit(values: DesignChoice) {
		const result = await onChoose(values.designId);
		if (result && !result.ok) form.setError("root", { message: result.message });
	}

	const rootError = form.formState.errors.root;
	const { suggested, others } = designsForEventType(eventType);
	const groups = [
		{ heading: `${eventTypeNames[eventType]} designs`, designIds: suggested },
		{ heading: suggested.length > 0 ? "More designs" : null, designIds: others }
	].filter(group => group.designIds.length > 0);

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-8">
			<Controller
				control={form.control}
				name="designId"
				render={({ field, fieldState }) => (
					<FieldSet data-invalid={fieldState.invalid}>
						<FieldLegend>Design</FieldLegend>
						<FieldDescription>
							Each design shows how your card will look. You can change it later.
						</FieldDescription>
						<RadioGroup
							name={field.name}
							value={field.value ?? null}
							onValueChange={value => field.onChange(value)}
							inputRef={field.ref}
							aria-invalid={fieldState.invalid}
							className="flex flex-col gap-6"
						>
							{groups.map(group => (
								<section
									key={group.heading ?? "all"}
									aria-label={group.heading ?? undefined}
									className="flex flex-col gap-3"
								>
									{group.heading ? (
										<h3 className="text-muted-foreground text-sm font-medium">{group.heading}</h3>
									) : null}
									<div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
										{group.designIds.map(designId => (
											<FieldLabel
												key={designId}
												htmlFor={`design-${designId}`}
												className="*:data-[slot=field]:p-2.5"
											>
												<Field className="h-full justify-between gap-2.5">
													{/* The card is a picture of the design here; the radio's name is the design's name. */}
													<div aria-hidden="true">
														<InvitationCard designId={designId} content={content} />
													</div>
													<div className="flex items-center gap-3">
														<RadioGroupItem value={designId} id={`design-${designId}`} />
														<FieldTitle className="font-semibold">
															{designs[designId].name}
														</FieldTitle>
													</div>
												</Field>
											</FieldLabel>
										))}
									</div>
								</section>
							))}
						</RadioGroup>
						{fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
					</FieldSet>
				)}
			/>
			{rootError ? <FieldError errors={[rootError]} /> : null}
			<div className="flex flex-wrap items-center gap-3 border-t pt-5">
				{onBack ? (
					<Button type="button" variant="ghost" onClick={onBack}>
						<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
						Back
					</Button>
				) : null}
				<span className="grow" />
				<LoadingButton type="submit" size="lg" loading={form.formState.isSubmitting}>
					{submitLabel}
				</LoadingButton>
			</div>
		</form>
	);
}
