"use client";

import { Add01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type Control, useFieldArray, useFormState } from "react-hook-form";

import { TextInputField } from "@/components/form/form-fields";
import { Button } from "@/components/ui/button";
import {
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLegend,
	FieldSet
} from "@/components/ui/field";

import { type EventDetailsInput, maxInviters } from "@/features/invitations/schemas/event-schemas";

/** The inviters printed at the bottom of the card, in order. At least one. */
export function InviterFields({ control }: { control: Control<EventDetailsInput> }) {
	const { fields, append, remove } = useFieldArray({ control, name: "inviters" });
	const { errors } = useFormState({ control, name: "inviters" });
	const listError =
		errors.inviters?.root ?? (errors.inviters?.message ? errors.inviters : undefined);

	return (
		<FieldSet>
			<FieldLegend>Inviters</FieldLegend>
			<FieldDescription>
				The people inviting, printed at the bottom of the card. Guests can call them from the guest
				page.
			</FieldDescription>
			{fields.map((entry, index) => (
				<FieldSet key={entry.id} className="rounded-3xl border p-4">
					<div className="flex items-center justify-between gap-2">
						<FieldLegend variant="label" className="mb-0">
							Inviter {index + 1}
						</FieldLegend>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label={`Remove inviter ${index + 1}`}
							disabled={fields.length === 1}
							onClick={() => remove(index)}
						>
							<HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
						</Button>
					</div>
					<FieldGroup>
						<TextInputField
							control={control}
							name={`inviters.${index}.name`}
							label="Inviter's name"
							placeholder="Full name"
						/>
						<TextInputField
							control={control}
							name={`inviters.${index}.relation`}
							label="Relation"
							description="Optional, such as the groom's father."
							placeholder="Groom's father"
						/>
						<TextInputField
							control={control}
							name={`inviters.${index}.phone`}
							label="Phone"
							description="Optional. Guests can tap to call it."
							type="tel"
							autoComplete="tel"
							placeholder="01700-000000"
						/>
					</FieldGroup>
				</FieldSet>
			))}
			{listError ? <FieldError errors={[listError]} /> : null}
			<Button
				type="button"
				variant="outline"
				className="self-start"
				disabled={fields.length >= maxInviters}
				onClick={() => append({ name: "", relation: "", phone: "" })}
			>
				<HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
				Add inviter
			</Button>
		</FieldSet>
	);
}
