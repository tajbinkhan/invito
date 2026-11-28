"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { SelectField } from "@/components/form/form-fields";

import type { DesignId } from "@/features/designs/schemas/design-id";
import { guestDesignOptions } from "@/features/guests/utils/guest-design-options";

type GuestDesignFieldProps<Values extends FieldValues> = {
	control: Control<Values>;
	name: FieldPath<Values>;
	idPrefix: string;
	/** The event's design, the first choice. */
	eventDesignId: DesignId;
	label?: string;
	description?: string;
};

/** Picks the card design a guest sees: the event's, or one of their own. */
export function GuestDesignField<Values extends FieldValues>({
	control,
	name,
	idPrefix,
	eventDesignId,
	label = "Card design",
	description = "The event's design follows any change to the event. Pick another to give this guest their own."
}: GuestDesignFieldProps<Values>) {
	return (
		<SelectField
			control={control}
			name={name}
			idPrefix={idPrefix}
			label={label}
			description={description}
			placeholder="Pick a design"
			options={guestDesignOptions(eventDesignId)}
		/>
	);
}
