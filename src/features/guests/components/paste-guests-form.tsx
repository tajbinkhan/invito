"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { type AddedGuests, AddedGuestsMessage } from "./added-guests-message";
import { TextareaField } from "@/features/events/components/form-fields";
import {
	type PastedGuestsInput,
	maxPastedGuests,
	pastedGuestsFormSchema
} from "@/features/invitations/schemas/guest-schemas";
import type { AddGuestsActionResult } from "@/features/invitations/types/guest-action-result";

type PasteGuestsFormProps = {
	/** Adds every guest in the pasted text; the form shows any errors it returns. */
	onAdd: (pasted: PastedGuestsInput) => Promise<AddGuestsActionResult>;
};

/** Adds a pasted list: one guest per line, with an optional phone number on each line. */
export function PasteGuestsForm({ onAdd }: PasteGuestsFormProps) {
	const form = useForm<PastedGuestsInput>({
		resolver: zodResolver(pastedGuestsFormSchema),
		defaultValues: { text: "" }
	});
	const [lastAdded, setLastAdded] = useState<AddedGuests | null>(null);

	async function onSubmit(values: PastedGuestsInput) {
		setLastAdded(null);
		// The server checks the text with the same rules, then adds the guests.
		const result = await onAdd({ text: values.text });
		if (!result.ok) {
			const textError = result.fieldErrors.find(fieldError => fieldError.path === "text");
			if (textError) form.setError("text", { message: textError.message });
			form.setError("root", { message: result.message });
			return;
		}
		form.reset();
		setLastAdded({ added: result.added, duplicateNames: result.duplicateNames });
	}

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
			<TextareaField
				control={form.control}
				name="text"
				idPrefix="paste-guests"
				label="Guest list"
				description={`One guest per line, with a phone number at the end of the line if you have one. Up to ${maxPastedGuests} guests at a time.`}
				placeholder={"Rahim Uddin 01711-000000\nSelina Begum\nKarim Mia, +880 1811-000000"}
			/>
			<FieldError errors={[form.formState.errors.root]} />
			<LoadingButton type="submit" className="self-start" loading={form.formState.isSubmitting}>
				Add guests
			</LoadingButton>
			{lastAdded ? <AddedGuestsMessage {...lastAdded} /> : null}
		</form>
	);
}
