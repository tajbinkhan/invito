"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { TextInputField } from "@/components/form/form-fields";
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
	type EventLinkJoinFormValues,
	eventLinkJoinFormSchema
} from "@/features/invitations/schemas/event-link-schemas";
import { guestNameMaxLength } from "@/features/invitations/schemas/guest-schemas";
import type { JoinEventLinkActionResult } from "@/features/invitations/types/event-link";

type EventLinkJoinFormProps = {
	text: RsvpText;
	language: EventLanguage;
	/** The event's default seat limit, which every visitor gets. */
	seatLimit: number;
	/** False in a preview: the form can be filled in but not sent. */
	canSend: boolean;
	onSubmit: (values: EventLinkJoinFormValues) => Promise<JoinEventLinkActionResult>;
};

const emptyValues: EventLinkJoinFormValues = {
	name: "",
	phone: "",
	attending: "",
	partySize: 1
};

/**
 * The event link's RSVP form: the visitor's name, an optional phone number,
 * and coming or not. Once the server adds them to the guest list, the page
 * moves to their own invitation, where they can change or cancel the answer.
 */
export function EventLinkJoinForm({
	text,
	language,
	seatLimit,
	canSend,
	onSubmit
}: EventLinkJoinFormProps) {
	const router = useRouter();
	const [moving, startMoving] = useTransition();
	const seats = formatNumber(seatLimit, language);
	const form = useForm<EventLinkJoinFormValues>({
		resolver: zodResolver(
			eventLinkJoinFormSchema(seatLimit, {
				name: text.nameRequired,
				nameTooLong: text.nameTooLong(formatNumber(guestNameMaxLength, language)),
				phone: text.phoneInvalid,
				chooseAnswer: text.chooseAnswer,
				partySize: text.partySizeError(seats)
			})
		),
		defaultValues: emptyValues
	});
	const attending = useWatch({ control: form.control, name: "attending" });

	async function submit(values: EventLinkJoinFormValues) {
		let result: JoinEventLinkActionResult;
		try {
			result = await onSubmit({
				name: values.name,
				phone: values.phone,
				attending: values.attending,
				partySize: values.partySize
			});
		} catch {
			form.setError("root", { message: text.failed });
			return;
		}
		// Navigating here, not with redirect() in the Server Action: the visitor
		// stays on the page with an error when the join fails, and the button
		// keeps spinning until their invitation opens.
		if (result.status === "joined") {
			const code = result.code;
			startMoving(() => router.replace(`/i/${code}`));
		}
		if (result.status === "party-size") {
			const limit = result.seatLimit;
			form.setValue("partySize", Math.max(1, Math.min(values.partySize, limit)));
			form.setError("partySize", {
				message: text.partySizeError(formatNumber(limit, language))
			});
		}
		if (result.status === "unavailable") form.setError("root", { message: text.unavailable });
		// The event's own host signed in after the page loaded: the server
		// refuses them, as the preview would have.
		if (result.status === "preview") form.setError("root", { message: text.previewOff });
		if (result.status === "invalid" || result.status === "busy") {
			form.setError("root", { message: text.failed });
		}
	}

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
			<TextInputField
				control={form.control}
				name="name"
				label={text.nameLabel}
				placeholder={text.namePlaceholder}
				idPrefix="event-link-join"
				autoComplete="name"
			/>
			<TextInputField
				control={form.control}
				name="phone"
				label={text.phoneLabel}
				placeholder={text.phonePlaceholder}
				idPrefix="event-link-join"
				type="tel"
				autoComplete="tel"
			/>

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
					loading={form.formState.isSubmitting || moving}
				>
					{text.send}
				</LoadingButton>
			</div>
		</form>
	);
}
