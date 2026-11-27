"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { RadioCardField } from "@/components/form/radio-card-field";
import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { PartySizeStepper } from "./party-size-stepper";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import { formatNumber } from "@/features/card-content/utils/format";
import {
	accentButtonClass,
	choiceCardClass,
	choiceRadioClass
} from "@/features/guest-page/utils/guest-page-classes";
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

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
			<RadioCardField
				control={form.control}
				name="attending"
				legend={text.question}
				description={text.seatLimit(seats, seatLimit)}
				descriptionClassName="gp-muted"
				options={[
					{ value: "yes", title: text.yes },
					{ value: "no", title: text.no }
				]}
				radioPlacement="start"
				cardClassName={choiceCardClass}
				radioClassName={choiceRadioClass}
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
					className={accentButtonClass}
					disabled={!canSend}
					loading={form.formState.isSubmitting}
				>
					{text.send}
				</LoadingButton>
			</div>
		</form>
	);
}
