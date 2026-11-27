"use client";

import type { Control } from "react-hook-form";

import { NumberField, TextInputField } from "@/components/form/form-fields";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";

import type { EventType } from "@/features/card-content/types/event-type";
import type { EventDetailsInput } from "@/features/invitations/schemas/event-schemas";

type HonoreeFieldsProps = {
	control: Control<EventDetailsInput>;
	eventType: EventType;
};

/** The honoree section of the event form. It depends on the event type; Other has none. */
export function HonoreeFields({ control, eventType }: HonoreeFieldsProps) {
	if (eventType === "other") return null;

	return (
		<FieldSet>
			<FieldLegend>Honorees</FieldLegend>
			<FieldGroup>
				{eventType === "anniversary" ? (
					<>
						<TextInputField
							control={control}
							name="honorees.partnerOne"
							label="First partner's name"
							placeholder="As it should appear on the card"
						/>
						<TextInputField
							control={control}
							name="honorees.partnerTwo"
							label="Second partner's name"
							placeholder="As it should appear on the card"
						/>
						<NumberField
							control={control}
							name="honorees.years"
							label="Years married"
							placeholder="25"
							min={1}
							max={100}
						/>
					</>
				) : eventType === "birthday" ? (
					<>
						<TextInputField
							control={control}
							name="honorees.name"
							label="Birthday person's name"
							placeholder="As it should appear on the card"
						/>
						<NumberField
							control={control}
							name="honorees.age"
							label="Age they are turning"
							description="Optional. Leave it empty to keep the age off the card."
							placeholder="5"
							min={1}
							max={150}
						/>
					</>
				) : (
					<>
						<TextInputField
							control={control}
							name="honorees.groom.name"
							label="Groom's name"
							placeholder="As it should appear on the card"
						/>
						<TextInputField
							control={control}
							name="honorees.groom.parents"
							label="Groom's parents"
							description="Optional. Printed under the groom's name."
							placeholder="Father: … · Mother: …"
						/>
						<TextInputField
							control={control}
							name="honorees.bride.name"
							label="Bride's name"
							placeholder="As it should appear on the card"
						/>
						<TextInputField
							control={control}
							name="honorees.bride.parents"
							label="Bride's parents"
							description="Optional. Printed under the bride's name."
							placeholder="Father: … · Mother: …"
						/>
					</>
				)}
			</FieldGroup>
		</FieldSet>
	);
}
