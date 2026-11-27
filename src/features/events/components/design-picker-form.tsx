"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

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
import { designs } from "@/features/designs/components/designs";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import { type DesignId, designIds } from "@/features/designs/schemas/design-id";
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
	/** Picked at the start; none when the host has not chosen yet. */
	currentDesignId?: DesignId;
	submitLabel: string;
	onChoose: (designId: DesignId) => Promise<ChooseDesignResult> | void;
};

/** All seven designs, each drawn with the same content, to pick one from. */
export function DesignPickerForm({
	content,
	currentDesignId,
	submitLabel,
	onChoose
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
							className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
						>
							{designIds.map(designId => (
								<FieldLabel key={designId} htmlFor={`design-${designId}`}>
									<Field className="gap-3">
										{/* The card is a picture of the design here; the radio's name is the design's name. */}
										<div aria-hidden="true">
											<InvitationCard
												designId={designId}
												content={content}
												className="rounded-lg"
											/>
										</div>
										<div className="flex items-center gap-3">
											<RadioGroupItem value={designId} id={`design-${designId}`} />
											<FieldTitle>{designs[designId].name}</FieldTitle>
										</div>
									</Field>
								</FieldLabel>
							))}
						</RadioGroup>
						{fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
					</FieldSet>
				)}
			/>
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
			</div>
		</form>
	);
}
