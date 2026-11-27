"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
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
import type { EventLanguage } from "@/features/card-content/types/event-language";
import { type EventType, eventTypeNames, eventTypes } from "@/features/card-content/types/event-type";
import { type EventStartValues, eventStartSchema } from "@/features/events/schemas/event-start-schema";

const eventTypeHints: Record<EventType, string> = {
	wedding: "Groom and bride, with their parents",
	walima: "Groom and bride, with their parents",
	holud: "Groom and bride, with their parents",
	engagement: "Groom and bride, with their parents",
	anniversary: "The couple and how many years",
	birthday: "The birthday person and their age",
	other: "Any other occasion, with no honorees"
};

const languageOptions: { value: EventLanguage; title: string; hint: string }[] = [
	{ value: "bn", title: "Bengali", hint: "বাংলা, with Bengali digits and the Bengali date" },
	{ value: "en", title: "English", hint: "Card and guest page in English" }
];

type EventStartFormProps = {
	onStart: (values: EventStartValues) => void;
};

/** The create flow's first step: the event type and the event language. */
export function EventStartForm({ onStart }: EventStartFormProps) {
	const form = useForm({
		resolver: zodResolver(eventStartSchema),
		defaultValues: { language: "bn" }
	});

	return (
		<form
			noValidate
			onSubmit={form.handleSubmit(values =>
				onStart({ eventType: values.eventType, language: values.language })
			)}
			className="flex flex-col gap-10"
		>
			<Controller
				control={form.control}
				name="eventType"
				render={({ field, fieldState }) => (
					<FieldSet data-invalid={fieldState.invalid}>
						<FieldLegend>Event type</FieldLegend>
						<FieldDescription>
							It sets the starting wording on the card and which honorees to fill in.
						</FieldDescription>
						<RadioGroup
							name={field.name}
							value={field.value ?? null}
							onValueChange={value => field.onChange(value)}
							inputRef={field.ref}
							aria-invalid={fieldState.invalid}
							className="grid gap-3 sm:grid-cols-2"
						>
							{eventTypes.map(eventType => (
								<FieldLabel key={eventType} htmlFor={`event-type-${eventType}`}>
									<Field orientation="horizontal">
										<FieldContent>
											<FieldTitle>{eventTypeNames[eventType]}</FieldTitle>
											<FieldDescription>{eventTypeHints[eventType]}</FieldDescription>
										</FieldContent>
										<RadioGroupItem value={eventType} id={`event-type-${eventType}`} />
									</Field>
								</FieldLabel>
							))}
						</RadioGroup>
						{fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
					</FieldSet>
				)}
			/>
			<Controller
				control={form.control}
				name="language"
				render={({ field, fieldState }) => (
					<FieldSet data-invalid={fieldState.invalid}>
						<FieldLegend>Event language</FieldLegend>
						<FieldDescription>
							The language of the card and the guest page. Your own screens stay in English.
						</FieldDescription>
						<RadioGroup
							name={field.name}
							value={field.value ?? null}
							onValueChange={value => field.onChange(value)}
							inputRef={field.ref}
							aria-invalid={fieldState.invalid}
							className="grid gap-3 sm:grid-cols-2"
						>
							{languageOptions.map(option => (
								<FieldLabel key={option.value} htmlFor={`event-language-${option.value}`}>
									<Field orientation="horizontal">
										<FieldContent>
											<FieldTitle>{option.title}</FieldTitle>
											<FieldDescription>{option.hint}</FieldDescription>
										</FieldContent>
										<RadioGroupItem value={option.value} id={`event-language-${option.value}`} />
									</Field>
								</FieldLabel>
							))}
						</RadioGroup>
						{fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
					</FieldSet>
				)}
			/>
			<Button type="submit" size="lg" className="self-start">
				Continue
			</Button>
		</form>
	);
}
