"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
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
	wedding: "The marriage ceremony, with the groom, bride and their parents",
	walima: "The reception after the wedding, hosted by the groom's family",
	holud: "The turmeric ceremony before the wedding",
	engagement: "The promise before the wedding. Groom, bride and their parents",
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
			className="flex flex-col gap-8"
		>
			<RadioCardField
				control={form.control}
				name="eventType"
				legend="Event type"
				description="It sets the starting wording on the card and which honorees to fill in."
				options={eventTypeOptions}
				radioPlacement="start"
				className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
			/>
			<RadioCardField
				control={form.control}
				name="language"
				legend="Event language"
				description="The language of the card and the guest page. Your own screens stay in English."
				options={languageOptions}
				radioPlacement="start"
				className="grid gap-3 sm:grid-cols-2"
			/>
			<div className="flex flex-wrap items-center gap-3 border-t pt-5">
				<Button variant="ghost" nativeButton={false} render={<Link href="/events" />}>
					Cancel
				</Button>
				<span className="grow" />
				<Button type="submit" size="lg">
					Continue
				</Button>
			</div>
		</form>
	);
}
