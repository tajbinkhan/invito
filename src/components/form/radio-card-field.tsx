"use client";

import { type ReactNode, useId } from "react";
import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form";

import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSet,
	FieldTitle
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export type RadioCardOption<Value extends string> = {
	value: Value;
	title: ReactNode;
	hint?: ReactNode;
};

type RadioCardFieldProps<Values extends FieldValues, Value extends string> = {
	control: Control<Values>;
	name: FieldPath<Values>;
	legend: ReactNode;
	description?: ReactNode;
	options: RadioCardOption<Value>[];
	/** Where the radio sits in each card, before or after its title. */
	radioPlacement?: "start" | "end";
	className?: string;
	descriptionClassName?: string;
	cardClassName?: string;
	radioClassName?: string;
};

/**
 * One choice from a few, each drawn as a card with a title, an optional hint
 * and its radio, inside a fieldset with a legend and the field's error. An
 * empty string or no value means nothing is picked yet.
 */
// Used when the caller passes no classes of its own (the guest page passes its design's).
const defaultCardClass =
	"has-[>[data-slot=field]]:border-control has-[>[data-slot=field]]:bg-card has-data-checked:has-[>[data-slot=field]]:border-primary has-data-checked:bg-accent";
const defaultRadioClass = "border-control bg-card";

export function RadioCardField<Values extends FieldValues, Value extends string>({
	control,
	name,
	legend,
	description,
	options,
	radioPlacement = "end",
	className,
	descriptionClassName,
	cardClassName,
	radioClassName
}: RadioCardFieldProps<Values, Value>) {
	const idPrefix = useId();
	const legendId = `${idPrefix}-legend`;
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<FieldSet data-invalid={fieldState.invalid}>
					<FieldLegend id={legendId}>{legend}</FieldLegend>
					{description ? (
						<FieldDescription className={descriptionClassName}>{description}</FieldDescription>
					) : null}
					<RadioGroup
						name={field.name}
						value={field.value === "" || field.value === undefined ? null : field.value}
						onValueChange={value => field.onChange(value)}
						inputRef={field.ref}
						aria-labelledby={legendId}
						aria-invalid={fieldState.invalid}
						className={className}
					>
						{options.map(option => {
							const id = `${idPrefix}-${option.value}`;
							const radio = (
								<RadioGroupItem
									value={option.value}
									id={id}
									className={radioClassName ?? defaultRadioClass}
								/>
							);
							return (
								<FieldLabel
									key={option.value}
									htmlFor={id}
									className={cardClassName ?? defaultCardClass}
								>
									<Field orientation="horizontal">
										{radioPlacement === "start" ? radio : null}
										<FieldContent>
											<FieldTitle>{option.title}</FieldTitle>
											{option.hint ? <FieldDescription>{option.hint}</FieldDescription> : null}
										</FieldContent>
										{radioPlacement === "end" ? radio : null}
									</Field>
								</FieldLabel>
							);
						})}
					</RadioGroup>
					{fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
				</FieldSet>
			)}
		/>
	);
}
