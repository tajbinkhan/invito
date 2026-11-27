"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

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

import { PartySizeStepper } from "./party-size-stepper";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import { formatNumber } from "@/features/card-content/utils/format";
import type { RsvpText } from "@/features/guest-page/utils/guest-page-text";
import {
	type RsvpAnswer,
	type RsvpFormValues,
	rsvpFormSchema,
	toRsvpAnswer
} from "@/features/invitations/schemas/rsvp-schemas";
import type { GuestRsvp, RsvpActionResult } from "@/features/invitations/types/rsvp";

type RsvpFormProps = {
	text: RsvpText;
	language: EventLanguage;
	seatLimit: number;
	/** The answer on record, to start from when changing it. */
	initial: GuestRsvp | null;
	/** False in a preview: the answer can be picked but not sent. */
	canSend: boolean;
	onSubmit: (answer: RsvpAnswer) => Promise<RsvpActionResult>;
};

function defaultValues(initial: GuestRsvp | null, seatLimit: number): RsvpFormValues {
	if (!initial) return { attending: "", partySize: 1 };
	return initial.attending
		? { attending: "yes", partySize: Math.max(1, Math.min(initial.partySize, seatLimit)) }
		: { attending: "no", partySize: 1 };
}

/** Coming or not, and when coming, how many people (up to the seat limit). */
export function RsvpForm({ text, language, seatLimit, initial, canSend, onSubmit }: RsvpFormProps) {
	const legendId = useId();
	const seats = formatNumber(seatLimit, language);
	const form = useForm<RsvpFormValues>({
		resolver: zodResolver(
			rsvpFormSchema(seatLimit, {
				chooseAnswer: text.chooseAnswer,
				partySize: text.partySizeError(seats)
			})
		),
		defaultValues: defaultValues(initial, seatLimit)
	});
	const attending = useWatch({ control: form.control, name: "attending" });

	async function submit(values: RsvpFormValues) {
		let result: RsvpActionResult;
		try {
			result = await onSubmit(toRsvpAnswer(values));
		} catch {
			form.setError("root", { message: text.failed });
			return;
		}
		if (result.status === "party-size") {
			const limit = result.seatLimit;
			form.setValue("partySize", Math.max(1, Math.min(values.partySize, limit)));
			form.setError("partySize", {
				message: text.partySizeError(formatNumber(limit, language))
			});
		}
		if (result.status === "unavailable") form.setError("root", { message: text.unavailable });
		if (result.status === "invalid" || result.status === "busy") {
			form.setError("root", { message: text.failed });
		}
	}

	const idPrefix = useId();
	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
			<Controller
				control={form.control}
				name="attending"
				render={({ field, fieldState }) => (
					<FieldSet data-invalid={fieldState.invalid}>
						<FieldLegend id={legendId}>{text.question}</FieldLegend>
						<FieldDescription className="gp-muted">
							{text.seatLimit(seats, seatLimit)}
						</FieldDescription>
						<RadioGroup
							name={field.name}
							value={field.value === "" ? null : field.value}
							onValueChange={value => field.onChange(value)}
							inputRef={field.ref}
							aria-labelledby={legendId}
							aria-invalid={fieldState.invalid}
						>
							{(["yes", "no"] as const).map(choice => (
								<FieldLabel key={choice} htmlFor={`${idPrefix}-${choice}`} className="gp-choice">
									<Field orientation="horizontal">
										<RadioGroupItem
											value={choice}
											id={`${idPrefix}-${choice}`}
											className="gp-radio"
										/>
										<FieldTitle>{choice === "yes" ? text.yes : text.no}</FieldTitle>
									</Field>
								</FieldLabel>
							))}
						</RadioGroup>
						{fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
					</FieldSet>
				)}
			/>

			{attending === "yes" ? (
				<PartySizeStepper
					control={form.control}
					name="partySize"
					max={seatLimit}
					text={text}
					language={language}
				/>
			) : null}

			<div className="flex flex-col gap-3">
				{rootError ? <FieldError errors={[rootError]} /> : null}
				{canSend ? null : <p className="gp-muted text-sm">{text.previewOff}</p>}
				<LoadingButton
					type="submit"
					size="lg"
					className="gp-button-accent"
					disabled={!canSend}
					loading={form.formState.isSubmitting}
				>
					{text.send}
				</LoadingButton>
			</div>
		</form>
	);
}
