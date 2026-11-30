"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type FieldPath, useForm } from "react-hook-form";

import { TextInputField } from "@/components/form/form-fields";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { GuestDesignField } from "./guest-design-field";
import type { DesignId } from "@/features/designs/schemas/design-id";
import {
	type AddGuestInput,
	type AddGuestValues,
	addGuestSchema
} from "@/features/invitations/schemas/guest-schemas";
import type { AddGuestsActionResult } from "@/features/invitations/types/guest-action-result";

type AddGuestFormProps = {
	/** The event's design, the design picker's first choice. */
	eventDesignId: DesignId;
	/** Adds the guest; the form shows any errors it returns. */
	onAdd: (guest: AddGuestValues) => Promise<AddGuestsActionResult>;
	/** Runs once the guest is added, so the dialog around the form can close. */
	onAdded: () => void;
};

/** Adds one guest with a name, an optional phone number and their card design. */
export function AddGuestForm({ eventDesignId, onAdd, onAdded }: AddGuestFormProps) {
	const form = useForm<AddGuestInput, unknown, AddGuestValues>({
		resolver: zodResolver(addGuestSchema),
		defaultValues: { name: "", phone: "", design: "event" }
	});

	async function onSubmit(values: AddGuestValues) {
		const result = await onAdd({ name: values.name, phone: values.phone, design: values.design });
		if (!result.ok) {
			for (const fieldError of result.fieldErrors) {
				form.setError(fieldError.path as FieldPath<AddGuestInput>, { message: fieldError.message });
			}
			form.setError("root", { message: result.message });
			return;
		}
		// The new guest shows on the list, with "Same name" if the name repeats.
		onAdded();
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
				<GuestDesignField
					control={form.control}
					name="design"
					idPrefix="add-guest"
					eventDesignId={eventDesignId}
				/>
			</FieldGroup>
			<FieldError errors={[form.formState.errors.root]} />
			<LoadingButton type="submit" className="self-end" loading={form.formState.isSubmitting}>
				Add guest
			</LoadingButton>
		</form>
	);
}
