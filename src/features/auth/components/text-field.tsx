"use client";

import type { HTMLInputAutoCompleteAttribute, HTMLInputTypeAttribute } from "react";
import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type TextFieldProps<Values extends FieldValues> = {
	control: Control<Values>;
	name: FieldPath<Values>;
	label: string;
	placeholder: string;
	type?: HTMLInputTypeAttribute;
	autoComplete?: HTMLInputAutoCompleteAttribute;
};

// One labelled text input wired to react-hook-form, with its error below it.
export function TextField<Values extends FieldValues>({
	control,
	name,
	label,
	placeholder,
	type = "text",
	autoComplete
}: TextFieldProps<Values>) {
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => {
				const id = `field-${name}`;
				const errorId = `${id}-error`;
				return (
					<Field data-invalid={fieldState.invalid}>
						<FieldLabel htmlFor={id}>{label}</FieldLabel>
						<Input
							{...field}
							id={id}
							type={type}
							autoComplete={autoComplete}
							placeholder={placeholder}
							aria-invalid={fieldState.invalid}
							aria-describedby={fieldState.invalid ? errorId : undefined}
						/>
						{fieldState.invalid ? <FieldError id={errorId} errors={[fieldState.error]} /> : null}
					</Field>
				);
			}}
		/>
	);
}
