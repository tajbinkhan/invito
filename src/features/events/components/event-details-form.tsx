"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import {
	type Control,
	type DefaultValues,
	type FieldPath,
	useForm,
	useWatch
} from "react-hook-form";

import {
	NumberField,
	SelectField,
	SwitchField,
	TextInputField,
	TextareaField
} from "@/components/form/form-fields";
import {
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLegend,
	FieldSet
} from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { EventPreview } from "./event-preview";
import { HonoreeFields } from "./honoree-fields";
import { InviterFields } from "./inviter-fields";
import { formatBengaliDate } from "@/features/card-content/utils/bengali-date";
import type { DesignId } from "@/features/designs/schemas/design-id";
import { timeZoneOptions } from "@/features/events/utils/time-zones";
import { toEventDetailsPayload } from "@/features/events/utils/to-event-details-payload";
import {
	type EventDetails,
	type EventDetailsInput,
	eventDetailsSchema,
	greetingMaxLength,
	maxSeatLimit,
	noteMaxLength
} from "@/features/invitations/schemas/event-schemas";
import type { SaveFailure } from "@/features/invitations/types/save-event-result";

export type SaveResult = { ok: true } | SaveFailure;

type EventDetailsFormProps = {
	defaultValues: DefaultValues<EventDetailsInput>;
	designId: DesignId;
	submitLabel: string;
	/** Saves the details; the form shows any errors it returns. */
	onSave: (details: EventDetails) => Promise<SaveResult>;
	/** Shown under the button after a save that stays on this page. */
	savedMessage?: string;
};

function BengaliDateField({ control }: { control: Control<EventDetailsInput> }) {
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

/**
 * The event form with its live card preview. Used to create an event and to
 * edit one. The event type and event language are chosen before this form.
 */
export function EventDetailsForm({
	defaultValues,
	designId,
	submitLabel,
	onSave,
	savedMessage
}: EventDetailsFormProps) {
	const form = useForm<EventDetailsInput, unknown, EventDetails>({
		resolver: zodResolver(eventDetailsSchema),
		defaultValues
	});
	const [justSaved, setJustSaved] = useState(false);
	const { control } = form;
	const eventType = defaultValues.eventType ?? "other";
	const timeZone = useWatch({ control, name: "timeZone" });

	async function onSubmit(values: EventDetails) {
		setJustSaved(false);
		const result = await onSave(toEventDetailsPayload(values));
		if (!result.ok) {
			for (const fieldError of result.fieldErrors) {
				// The server reports paths of this same schema.
				form.setError(fieldError.path as FieldPath<EventDetailsInput>, {
					message: fieldError.message
				});
			}
			form.setError("root", { message: result.message });
			return;
		}
		setJustSaved(true);
	}

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)} className="grid gap-10 lg:grid-cols-5">
			<div className="flex flex-col gap-10 lg:col-span-3">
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

				<HonoreeFields control={control} eventType={eventType} />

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
						{defaultValues.language === "bn" ? <BengaliDateField control={control} /> : null}
					</FieldGroup>
				</FieldSet>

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

				<InviterFields control={control} />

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

				<div className="flex flex-col gap-3">
					{rootError ? <FieldError errors={[rootError]} /> : null}
					<LoadingButton
						type="submit"
						size="lg"
						className="self-start"
						loading={form.formState.isSubmitting}
					>
						{submitLabel}
					</LoadingButton>
					<FieldDescription aria-live="polite">
						{justSaved && savedMessage ? savedMessage : null}
					</FieldDescription>
				</div>
			</div>

			<div className="order-first lg:order-last lg:col-span-2">
				<div className="mx-auto w-full max-w-xs lg:sticky lg:top-6 lg:max-w-none">
					<EventPreview control={control} designId={designId} />
				</div>
			</div>
		</form>
	);
}
