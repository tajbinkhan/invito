"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { type FieldPath, useForm } from "react-hook-form";

import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { type AddedGuests, AddedGuestsMessage } from "./added-guests-message";
import { TextInputField } from "@/features/events/components/form-fields";
import { type NewGuest, newGuestSchema } from "@/features/invitations/schemas/guest-schemas";
import type { AddGuestsActionResult } from "@/features/invitations/types/guest-action-result";

type NewGuestInput = { name: string; phone: string };

type AddGuestFormProps = {
	/** Adds the guest; the form shows any errors it returns. */
	onAdd: (guest: NewGuest) => Promise<AddGuestsActionResult>;
};

/** Adds one guest with a name and an optional phone number. */
export function AddGuestForm({ onAdd }: AddGuestFormProps) {
	const form = useForm<NewGuestInput, unknown, NewGuest>({
		resolver: zodResolver(newGuestSchema),
		defaultValues: { name: "", phone: "" }
	});
	const [lastAdded, setLastAdded] = useState<AddedGuests | null>(null);

	async function onSubmit(values: NewGuest) {
		setLastAdded(null);
		const result = await onAdd({ name: values.name, phone: values.phone });
		if (!result.ok) {
			for (const fieldError of result.fieldErrors) {
				form.setError(fieldError.path as FieldPath<NewGuestInput>, { message: fieldError.message });
			}
			form.setError("root", { message: result.message });
			return;
		}
		form.reset();
		setLastAdded({ added: result.added, duplicateNames: result.duplicateNames });
	}

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="name"
					idPrefix="add-guest"
					label="Guest's name"
					placeholder="As it should appear on the invitation"
					autoComplete="off"
				/>
				<TextInputField
					control={form.control}
					name="phone"
					idPrefix="add-guest"
					type="tel"
					label="Phone number (optional)"
					description="Used to send the invitation on WhatsApp."
					placeholder="01711-000000"
					autoComplete="off"
				/>
			</FieldGroup>
			<FieldError errors={[form.formState.errors.root]} />
			<LoadingButton type="submit" className="self-start" loading={form.formState.isSubmitting}>
				Add guest
			</LoadingButton>
			{lastAdded ? <AddedGuestsMessage {...lastAdded} /> : null}
		</form>
	);
}
