"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { type Control, useForm, useWatch } from "react-hook-form";

import { TextareaField } from "@/components/form/form-fields";
import { Badge } from "@/components/ui/badge";
import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { type AddedGuests, AddedGuestsMessage } from "./added-guests-message";
import { GuestDesignField } from "./guest-design-field";
import type { DesignId } from "@/features/designs/schemas/design-id";
import {
	type PastedGuestsInput,
	type PastedGuestsValues,
	maxPastedGuests,
	pastedGuestsFormSchema
} from "@/features/invitations/schemas/guest-schemas";
import type { AddGuestsActionResult } from "@/features/invitations/types/guest-action-result";
import { parseGuestList } from "@/features/invitations/utils/parse-guest-list";
import { useReportUnsaved } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

type PasteGuestsFormProps = {
	/** The event's design, the design picker's first choice. */
	eventDesignId: DesignId;
	/** Names already on the event's list, to flag repeats before adding. */
	existingNames?: string[];
	/** Adds every guest in the pasted text; the form shows any errors it returns. */
	onAdd: (pasted: PastedGuestsValues) => Promise<AddGuestsActionResult>;
};

/** Adds a pasted list: one guest per line, with an optional phone number on each line. */
/**
 * How the pasted text will be read, line by line, before anything is added:
 * each name with its phone, lines that still need a name, and names already
 * on the list. The server reads the text with the same parser.
 */
function PastePreview({
	control,
	existingNames
}: {
	control: Control<PastedGuestsInput>;
	existingNames: string[];
}) {
	const text = useWatch({ control, name: "text" });
	const lines = parseGuestList(text ?? "");
	if (lines.length === 0) return null;
	const known = new Set(existingNames.map(name => name.trim().toLowerCase()));
	const needName = lines.filter(line => line.name === "").length;
	const ready = lines.length - needName;
	return (
		<div className="flex flex-col gap-2">
			<p className="text-sm" aria-live="polite">
				{ready === 1 ? "1 guest" : `${ready} guests`} ready to add
				{needName > 0
					? `, ${needName === 1 ? "1 line needs" : `${needName} lines need`} a name`
					: ""}
				.
			</p>
			<ul
				aria-label="Guests read from your list"
				className="flex flex-col gap-1.5 rounded-2xl border p-3 text-sm"
			>
				{lines.map(line => (
					<li
						key={line.line}
						className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"
					>
						<span className="flex flex-wrap items-center gap-2">
							{line.name === "" ? (
								<Badge variant="destructive">Line {line.line} needs a name</Badge>
							) : (
								line.name
							)}
							{line.name !== "" && known.has(line.name.toLowerCase()) ? (
								<Badge variant="outline">Already on your list</Badge>
							) : null}
						</span>
						<span className="text-muted-foreground tabular-nums">{line.phone || "No phone"}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

export function PasteGuestsForm({
	eventDesignId,
	existingNames = [],
	onAdd
}: PasteGuestsFormProps) {
	const form = useForm<PastedGuestsInput, unknown, PastedGuestsValues>({
		resolver: zodResolver(pastedGuestsFormSchema),
		defaultValues: { text: "", design: "event" }
	});
	const [lastAdded, setLastAdded] = useState<AddedGuests | null>(null);
	const pastedText = useWatch({ control: form.control, name: "text" });
	useReportUnsaved("paste", (pastedText ?? "").trim() !== "");

	async function onSubmit(values: PastedGuestsValues) {
		setLastAdded(null);
		// The server checks the text with the same rules, then adds the guests.
		const result = await onAdd({ text: values.text, design: values.design });
		if (!result.ok) {
			const textError = result.fieldErrors.find(fieldError => fieldError.path === "text");
			if (textError) form.setError("text", { message: textError.message });
			form.setError("root", { message: result.message });
			return;
		}
		form.reset({ text: "", design: values.design });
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
			<GuestDesignField
				control={form.control}
				name="design"
				idPrefix="paste-guests"
				eventDesignId={eventDesignId}
				description="Every guest in this list gets this design. You can change one guest's design later with Edit guest."
			/>
			<PastePreview control={form.control} existingNames={existingNames} />
			<FieldError errors={[form.formState.errors.root]} />
			<LoadingButton type="submit" className="self-end" loading={form.formState.isSubmitting}>
				Add guests
			</LoadingButton>
			{lastAdded ? <AddedGuestsMessage {...lastAdded} /> : null}
		</form>
	);
}
