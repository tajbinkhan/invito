"use client";

import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useId } from "react";
import { type Control, Controller, type FieldPathByValue, type FieldValues } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import { formatNumber } from "@/features/card-content/utils/format";
import { stepperButtonClass } from "@/features/guest-page/utils/guest-page-classes";
import type { RsvpText } from "@/features/guest-page/utils/guest-page-text";

type PartySizeStepperProps<Values extends FieldValues> = {
	control: Control<Values>;
	name: FieldPathByValue<Values, number>;
	max: number;
	text: RsvpText;
	language: EventLanguage;
};

/**
 * How many people are coming, from 1 to the seat limit, with one-fewer and
 * one-more buttons. The count is an <output>, so it shows Bengali digits on
 * Bengali events, which a number input cannot. Both the RSVP form and the
 * event link's join form use it.
 */
export function PartySizeStepper<Values extends FieldValues>({
	control,
	name,
	max,
	text,
	language
}: PartySizeStepperProps<Values>) {
	const outputId = useId();
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<Field data-invalid={fieldState.invalid}>
					<FieldLabel htmlFor={outputId}>{text.partySize}</FieldLabel>
					<div className="inline-flex items-center gap-1 self-start rounded-full border-[1.5px] border-(--gp-muted) p-1">
						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label={text.fewer}
							className={stepperButtonClass}
							disabled={field.value <= 1}
							onClick={() => field.onChange(field.value - 1)}
						>
							<HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
						</Button>
						<output
							id={outputId}
							aria-live="polite"
							className="min-w-12 text-center text-xl font-bold tabular-nums"
						>
							{formatNumber(field.value, language)}
						</output>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label={text.more}
							className={stepperButtonClass}
							disabled={field.value >= max}
							onClick={() => field.onChange(field.value + 1)}
						>
							<HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
						</Button>
					</div>
					{fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
				</Field>
			)}
		/>
	);
}
