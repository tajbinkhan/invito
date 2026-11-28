"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { type FieldPath, useForm } from "react-hook-form";

import { NumberField, TextInputField } from "@/components/form/form-fields";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import type { GuestRow } from "@/features/guests/utils/guest-row";
import { maxSeatLimit } from "@/features/invitations/schemas/event-schemas";
import {
	type GuestDetailsInput,
	type GuestDetailsValues,
	guestDetailsSchema
} from "@/features/invitations/schemas/guest-schemas";
import type { GuestActionResult } from "@/features/invitations/types/guest-action-result";

type EditGuestDialogProps = {
	guest: GuestRow;
	defaultSeatLimit: number;
	onSave: (guestId: string, details: GuestDetailsValues) => Promise<GuestActionResult>;
	/** Opens the dialog from elsewhere, such as a menu item. When set, no Edit button is drawn. */
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

function EditGuestForm({
	guest,
	defaultSeatLimit,
	onSave,
	onSaved
}: EditGuestDialogProps & { onSaved: () => void }) {
	const form = useForm<GuestDetailsInput, unknown, GuestDetailsValues>({
		resolver: zodResolver(guestDetailsSchema),
		defaultValues: {
			name: guest.name,
			phone: guest.phone,
			seatLimit: guest.seatLimitOverride ?? undefined
		}
	});
	const idPrefix = `edit-guest-${guest.id}`;

	async function onSubmit(values: GuestDetailsValues) {
		const result = await onSave(guest.id, {
			name: values.name,
			phone: values.phone,
			seatLimit: values.seatLimit
		});
		if (!result.ok) {
			for (const fieldError of result.fieldErrors) {
				form.setError(fieldError.path as FieldPath<GuestDetailsInput>, {
					message: fieldError.message
				});
			}
			form.setError("root", { message: result.message });
			return;
		}
		onSaved();
	}

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="name"
					idPrefix={idPrefix}
					label="Guest's name"
					placeholder="As it should appear on the invitation"
					autoComplete="off"
				/>
				<TextInputField
					control={form.control}
					name="phone"
					idPrefix={idPrefix}
					type="tel"
					label="Phone number (optional)"
					placeholder="01711-000000"
					autoComplete="off"
				/>
				<NumberField
					control={form.control}
					name="seatLimit"
					idPrefix={idPrefix}
					label="Seat limit"
					description={`How many people this guest can bring, themselves included. Leave it empty to use the event's default of ${defaultSeatLimit}.`}
					placeholder={`${defaultSeatLimit} (event default)`}
					min={1}
					max={maxSeatLimit}
				/>
			</FieldGroup>
			<FieldError errors={[form.formState.errors.root]} />
			<DialogFooter>
				<LoadingButton type="submit" loading={form.formState.isSubmitting}>
					Save guest
				</LoadingButton>
			</DialogFooter>
		</form>
	);
}

/** Edits a guest's name, phone number and own seat limit. */
export function EditGuestDialog({ open: openProp, onOpenChange, ...props }: EditGuestDialogProps) {
	const [openState, setOpenState] = useState(false);
	const controlled = openProp !== undefined;
	const open = controlled ? openProp : openState;
	function setOpen(next: boolean) {
		if (!controlled) setOpenState(next);
		onOpenChange?.(next);
	}
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{controlled ? null : (
				<DialogTrigger
					render={<Button variant="outline" size="sm" aria-label={`Edit ${props.guest.name}`} />}
				>
					Edit
				</DialogTrigger>
			)}
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Edit guest</DialogTitle>
					<DialogDescription>
						Changes show on their invitation. The invitation link stays the same.
					</DialogDescription>
				</DialogHeader>
				<EditGuestForm {...props} onSaved={() => setOpen(false)} />
			</DialogContent>
		</Dialog>
	);
}
