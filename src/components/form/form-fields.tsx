"use client";

import type { HTMLInputAutoCompleteAttribute, HTMLInputTypeAttribute, ReactNode } from "react";
import {
	type Control,
	Controller,
	type ControllerFieldState,
	type FieldPath,
	type FieldValues
} from "react-hook-form";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

// Form fields shared by every feature. Each one is a Controller inside a
// shadcn Field, with its label, optional description and error.

// A visible 3:1 edge and a card fill, so fields stand out from the page.
const controlClass = "border-control bg-card dark:bg-card";

type BaseFieldProps<Values extends FieldValues> = {
	control: Control<Values>;
	name: FieldPath<Values>;
	label: string;
	description?: ReactNode;
	/** Keeps ids unique when two forms on one page have a field of the same name. */
	idPrefix?: string;
};

function fieldIds(name: string, idPrefix = "field") {
	const id = `${idPrefix}-${name}`;
	return { id, errorId: `${id}-error`, descriptionId: `${id}-description` };
}

function describedBy(
	fieldState: ControllerFieldState,
	ids: ReturnType<typeof fieldIds>,
	hasDescription: boolean
) {
	const list = [hasDescription ? ids.descriptionId : null, fieldState.invalid ? ids.errorId : null];
	return list.filter(Boolean).join(" ") || undefined;
}

function FieldFooter({
	description,
	fieldState,
	ids
}: {
	description?: ReactNode;
	fieldState: ControllerFieldState;
	ids: ReturnType<typeof fieldIds>;
}) {
	return (
		<>
			{description ? (
				<FieldDescription id={ids.descriptionId}>{description}</FieldDescription>
			) : null}
			{fieldState.invalid ? <FieldError id={ids.errorId} errors={[fieldState.error]} /> : null}
		</>
	);
}

type TextInputFieldProps<Values extends FieldValues> = BaseFieldProps<Values> & {
	placeholder: string;
	type?: HTMLInputTypeAttribute;
	autoComplete?: HTMLInputAutoCompleteAttribute;
};

export function TextInputField<Values extends FieldValues>({
	control,
	name,
	label,
	description,
	idPrefix,
	placeholder,
	type = "text",
	autoComplete
}: TextInputFieldProps<Values>) {
	const ids = fieldIds(name, idPrefix);
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<Field data-invalid={fieldState.invalid}>
					<FieldLabel htmlFor={ids.id}>{label}</FieldLabel>
					<Input
						{...field}
						className={controlClass}
						value={field.value ?? ""}
						id={ids.id}
						type={type}
						autoComplete={autoComplete}
						placeholder={placeholder}
						aria-invalid={fieldState.invalid}
						aria-describedby={describedBy(fieldState, ids, Boolean(description))}
					/>
					<FieldFooter description={description} fieldState={fieldState} ids={ids} />
				</Field>
			)}
		/>
	);
}

type TextareaFieldProps<Values extends FieldValues> = BaseFieldProps<Values> & {
	placeholder: string;
};

export function TextareaField<Values extends FieldValues>({
	control,
	name,
	label,
	description,
	idPrefix,
	placeholder
}: TextareaFieldProps<Values>) {
	const ids = fieldIds(name, idPrefix);
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<Field data-invalid={fieldState.invalid}>
					<FieldLabel htmlFor={ids.id}>{label}</FieldLabel>
					<Textarea
						{...field}
						className={controlClass}
						value={field.value ?? ""}
						id={ids.id}
						placeholder={placeholder}
						aria-invalid={fieldState.invalid}
						aria-describedby={describedBy(fieldState, ids, Boolean(description))}
					/>
					<FieldFooter description={description} fieldState={fieldState} ids={ids} />
				</Field>
			)}
		/>
	);
}

type NumberFieldProps<Values extends FieldValues> = BaseFieldProps<Values> & {
	placeholder: string;
	min?: number;
	max?: number;
};

/** A whole-number input. An empty input is `undefined` in the form values. */
export function NumberField<Values extends FieldValues>({
	control,
	name,
	label,
	description,
	idPrefix,
	placeholder,
	min,
	max
}: NumberFieldProps<Values>) {
	const ids = fieldIds(name, idPrefix);
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<Field data-invalid={fieldState.invalid}>
					<FieldLabel htmlFor={ids.id}>{label}</FieldLabel>
					<Input
						className={controlClass}
						ref={field.ref}
						name={field.name}
						onBlur={field.onBlur}
						value={typeof field.value === "number" && !Number.isNaN(field.value) ? field.value : ""}
						onChange={event =>
							field.onChange(event.target.value === "" ? undefined : event.target.valueAsNumber)
						}
						id={ids.id}
						type="number"
						inputMode="numeric"
						min={min}
						max={max}
						step={1}
						placeholder={placeholder}
						aria-invalid={fieldState.invalid}
						aria-describedby={describedBy(fieldState, ids, Boolean(description))}
					/>
					<FieldFooter description={description} fieldState={fieldState} ids={ids} />
				</Field>
			)}
		/>
	);
}

export function SwitchField<Values extends FieldValues>({
	control,
	name,
	label,
	description,
	idPrefix
}: BaseFieldProps<Values>) {
	const ids = fieldIds(name, idPrefix);
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<Field orientation="horizontal" data-invalid={fieldState.invalid}>
					<Switch
						className="data-unchecked:bg-control"
						id={ids.id}
						name={field.name}
						checked={Boolean(field.value)}
						onCheckedChange={checked => field.onChange(checked)}
						onBlur={field.onBlur}
						inputRef={field.ref}
						aria-describedby={describedBy(fieldState, ids, Boolean(description))}
					/>
					<div className="flex flex-col gap-1">
						<FieldLabel htmlFor={ids.id}>{label}</FieldLabel>
						<FieldFooter description={description} fieldState={fieldState} ids={ids} />
					</div>
				</Field>
			)}
		/>
	);
}

type SelectFieldProps<Values extends FieldValues> = BaseFieldProps<Values> & {
	options: { value: string; label: string }[];
	placeholder: string;
};

export function SelectField<Values extends FieldValues>({
	control,
	name,
	label,
	description,
	idPrefix,
	options,
	placeholder
}: SelectFieldProps<Values>) {
	const ids = fieldIds(name, idPrefix);
	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<Field data-invalid={fieldState.invalid}>
					<FieldLabel htmlFor={ids.id}>{label}</FieldLabel>
					<Select
						name={field.name}
						value={field.value ?? null}
						onValueChange={value => field.onChange(value ?? "")}
						items={options}
						inputRef={field.ref}
					>
						<SelectTrigger
							id={ids.id}
							className={`w-full ${controlClass}`}
							onBlur={field.onBlur}
							aria-invalid={fieldState.invalid}
							aria-describedby={describedBy(fieldState, ids, Boolean(description))}
						>
							<SelectValue placeholder={placeholder} />
						</SelectTrigger>
						<SelectContent>
							{options.map(option => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<FieldFooter description={description} fieldState={fieldState} ids={ids} />
				</Field>
			)}
		/>
	);
}
