"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { RadioCardField, type RadioCardOption } from "@/components/form/radio-card-field";
import { Button } from "@/components/ui/button";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import {
	type EventType,
	eventTypeNames,
	eventTypes
} from "@/features/card-content/types/event-type";
import {
	type EventStartValues,
	eventStartSchema
} from "@/features/events/schemas/event-start-schema";

const eventTypeHints: Record<EventType, string> = {
	wedding: "Groom and bride, with their parents",
	walima: "Groom and bride, with their parents",
	holud: "Groom and bride, with their parents",
	engagement: "Groom and bride, with their parents",
	anniversary: "The couple and how many years",
	birthday: "The birthday person and their age",
	other: "Any other occasion, with no honorees"
};

const eventTypeOptions: RadioCardOption<EventType>[] = eventTypes.map(eventType => ({
	value: eventType,
	title: eventTypeNames[eventType],
	hint: eventTypeHints[eventType]
}));

const languageOptions: RadioCardOption<EventLanguage>[] = [
	{ value: "bn", title: "Bengali", hint: "বাংলা, with Bengali digits and the Bengali date" },
	{ value: "en", title: "English", hint: "Card and guest page in English" }
];

type EventStartFormProps = {
	onStart: (values: EventStartValues) => void;
};

/** The create flow's first step, which picks the event type and the event language. */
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
			<RadioCardField
				control={form.control}
				name="eventType"
				legend="Event type"
				description="It sets the starting wording on the card and which honorees to fill in."
				options={eventTypeOptions}
				className="grid gap-3 sm:grid-cols-2"
			/>
			<RadioCardField
				control={form.control}
				name="language"
				legend="Event language"
				description="The language of the card and the guest page. Your own screens stay in English."
				options={languageOptions}
				className="grid gap-3 sm:grid-cols-2"
			/>
			<Button type="submit" size="lg" className="self-start">
				Continue
			</Button>
		</form>
	);
}
