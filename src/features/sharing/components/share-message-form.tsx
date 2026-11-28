"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { TextareaField } from "@/components/form/form-fields";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import type { SaveShareMessageResult } from "@/features/invitations/types/share-action-result";
import {
	type ShareMessageValues,
	shareMessageSchema
} from "@/features/sharing/schemas/share-message-schema";
import { buildShareMessage } from "@/features/sharing/utils/share-message";
import { useReportUnsaved } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

type ShareMessageFormProps = {
	/** The event's current message: the host's own, or the default. */
	template: string;
	/** The default message in the event language. */
	defaultTemplate: string;
	eventTitle: string;
	/** The guest and link the preview under the box fills in. */
	preview: { guestName: string; link: string };
	onSave: (values: ShareMessageValues) => Promise<SaveShareMessageResult>;
};

/** Edits the message every guest gets with their link, once for the whole event. */
export function ShareMessageForm({
	template,
	defaultTemplate,
	eventTitle,
	preview,
	onSave
}: ShareMessageFormProps) {
	const form = useForm<ShareMessageValues>({
		resolver: zodResolver(shareMessageSchema),
		defaultValues: { template }
	});
	const current = useWatch({ control: form.control, name: "template" });
	const [saved, setSaved] = useState(false);
	useReportUnsaved("share", form.formState.isDirty);

	async function onSubmit(values: ShareMessageValues) {
		setSaved(false);
		const result = await onSave({ template: values.template });
		if (!result.ok) {
			const templateError = result.fieldErrors.find(error => error.path === "template");
			if (templateError) form.setError("template", { message: templateError.message });
			form.setError("root", { message: result.message });
			return;
		}
		form.reset({ template: values.template });
		setSaved(true);
	}

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
			<TextareaField
				control={form.control}
				name="template"
				idPrefix="share-message"
				label="Message"
				description="{guest} becomes the guest's name, {event} the event title and {link} their invitation link."
				placeholder="Dear {guest}, ... {link}"
			/>
			<section aria-labelledby="share-preview-heading" className="flex flex-col gap-2">
				<h3 id="share-preview-heading" className="text-sm font-medium">
					Preview for {preview.guestName}
				</h3>
				<p className="bg-success-soft text-foreground max-w-md self-end rounded-2xl rounded-br-sm p-3 text-sm wrap-anywhere whitespace-pre-line shadow-sm">
					{buildShareMessage({
						template: current,
						guestName: preview.guestName,
						eventTitle,
						link: preview.link
					})}
				</p>
			</section>
			<FieldError errors={[form.formState.errors.root]} />
			<div className="flex flex-wrap items-center gap-3">
				<LoadingButton type="submit" loading={form.formState.isSubmitting}>
					Save message
				</LoadingButton>
				<Button
					type="button"
					variant="outline"
					onClick={() => {
						setSaved(false);
						form.setValue("template", defaultTemplate, { shouldDirty: true });
					}}
				>
					Use the default message
				</Button>
				<span role="status" className="text-muted-foreground text-sm">
					{saved ? "Message saved." : ""}
				</span>
			</div>
		</form>
	);
}
