"use client";

import { type Control, useWatch } from "react-hook-form";

import {
	NumberField,
	SelectField,
	SwitchField,
	TextInputField,
	TextareaField
} from "@/components/form/form-fields";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";

import { formatBengaliDate } from "@/features/card-content/utils/bengali-date";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import { timeZoneOptions } from "@/features/events/utils/time-zones";
import {
	type EventDetailsInput,
	greetingMaxLength,
	maxSeatLimit,
	noteMaxLength
} from "@/features/invitations/schemas/event-schemas";

// The event form's sections. The edit form shows them all on one page; the
// create flow shows them a few at a time.

type SectionProps = { control: Control<EventDetailsInput> };

export function WordingFields({ control }: SectionProps) {
	return (
		<FieldSet>
			<FieldLegend>Wording</FieldLegend>
			<FieldGroup>
				<TextInputField
					control={control}
					name="title"
					label="Title"
					placeholder="The heading on the card"
				/>
				<TextareaField
					control={control}
					name="greeting"
					label="Greeting"
					description={`Starts with wording for this event. Up to ${greetingMaxLength} characters; a new line starts a new line on the card.`}
					placeholder="A few lines inviting your guests"
				/>
			</FieldGroup>
		</FieldSet>
	);
}

function BengaliDateField({ control }: SectionProps) {
	const date = useWatch({ control, name: "date" });
	const calculated = formatBengaliDate(date ?? "");
	return (
		<TextInputField
			control={control}
			name="bengaliDate"
			label="Bengali date"
			description={
				calculated
					? "Worked out from the event date. Type here only to print something else."
					: "Worked out from the event date once you pick it."
			}
			placeholder={calculated || "২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ"}
		/>
	);
}

export function DateTimeFields({
	control,
	language
}: SectionProps & { language: EventLanguage | undefined }) {
	const timeZone = useWatch({ control, name: "timeZone" });
	return (
		<FieldSet>
			<FieldLegend>Date and time</FieldLegend>
			<FieldGroup>
				<div className="grid gap-7 sm:grid-cols-2">
					<TextInputField
						control={control}
						name="date"
						label="Date"
						type="date"
						placeholder="YYYY-MM-DD"
					/>
					<TextInputField
						control={control}
						name="startTime"
						label="Start time"
						type="time"
						placeholder="HH:MM"
					/>
				</div>
				<SelectField
					control={control}
					name="timeZone"
					label="Time zone"
					description="Guests abroad see the time and countdown for this zone."
					options={timeZoneOptions(timeZone)}
					placeholder="Pick a time zone"
				/>
				{language === "bn" ? <BengaliDateField control={control} /> : null}
			</FieldGroup>
		</FieldSet>
	);
}

export function VenueFields({ control }: SectionProps) {
	return (
		<FieldSet>
			<FieldLegend>Venue</FieldLegend>
			<FieldGroup>
				<TextInputField
					control={control}
					name="venueName"
					label="Venue name"
					placeholder="Community hall, restaurant or home"
				/>
				<TextareaField
					control={control}
					name="address"
					label="Address"
					placeholder="Street, area and city"
				/>
				<TextInputField
					control={control}
					name="mapsUrl"
					label="Google Maps link"
					description="Optional. Without one, directions search for the address."
					type="url"
					placeholder="https://maps.app.goo.gl/…"
				/>
			</FieldGroup>
		</FieldSet>
	);
}

export function CardExtrasFields({ control }: SectionProps) {
	return (
		<FieldSet>
			<FieldLegend>On the card</FieldLegend>
			<FieldGroup>
				<TextareaField
					control={control}
					name="note"
					label="Special note"
					description={`Optional, up to ${noteMaxLength} characters. For example, asking guests not to bring gifts.`}
					placeholder="Anything important for your guests"
				/>
				<SwitchField
					control={control}
					name="bismillah"
					label="Bismillah block"
					description="The Bismillah at the top of the card, with a Quran verse on wedding events."
				/>
			</FieldGroup>
		</FieldSet>
	);
}

export function RsvpFields({ control }: SectionProps) {
	return (
		<FieldSet>
			<FieldLegend>RSVP</FieldLegend>
			<FieldGroup>
				<TextInputField
					control={control}
					name="rsvpDeadline"
					label="RSVP deadline"
					description="Optional. Without one, RSVPs close when the event starts."
					type="datetime-local"
					placeholder="YYYY-MM-DDTHH:MM"
				/>
				<NumberField
					control={control}
					name="defaultSeatLimit"
					label="Seats per guest"
					description="The largest party size a guest can RSVP for. You can change it for one guest later."
					placeholder="2"
					min={1}
					max={maxSeatLimit}
				/>
			</FieldGroup>
		</FieldSet>
	);
}
