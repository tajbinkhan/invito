"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Fragment, useState } from "react";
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
import {
	buildShareMessage,
	shareMessagePlaceholders
} from "@/features/sharing/utils/share-message";
import { useReportUnsaved } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

/** Which of the event's messages the form edits. */
export type ShareMessageKind = "invitation" | "reminder";

type ShareMessageFormProps = {
	kind?: ShareMessageKind;
	/** The event's current message: the host's own, or the default. */
	template: string;
	/** The default message in the event language. */
	defaultTemplate: string;
	eventTitle: string;
	/** The guest and link the preview fills in. */
	preview: { guestName: string; link: string };
	/** True when the preview uses an invented name because the event has no guests yet. */
	previewIsSample?: boolean;
	/** The event language, for the message box and the preview. */
	language?: string;
	onSave: (values: ShareMessageValues) => Promise<SaveShareMessageResult>;
};

type FormCopy = {
	/** Starts the ids on the page, which holds one form of each kind. */
	idPrefix: string;
	/** The form's name in the page's unsaved changes. */
	unsavedKey: string;
	heading: string;
	description: string;
	label: string;
	placeholder: string;
	insertLabel: string;
	resetLabel: string;
	saveLabel: string;
	savedStatus: string;
	previewHeading: (guestName: string) => string;
};

const formCopy: Record<ShareMessageKind, FormCopy> = {
	invitation: {
		idPrefix: "share-message",
		unsavedKey: "share",
		heading: "The message every guest gets",
		description:
			"The WhatsApp button in the guest list sends this, filled in for each guest. Write it once for the whole event.",
		label: "Message",
		placeholder: "Dear {guest}, ... {link}",
		insertLabel: "Add to message",
		resetLabel: "Use the starting message",
		saveLabel: "Save message",
		savedStatus: "Message saved.",
		previewHeading: guestName => `How ${guestName} sees it`
	},
	reminder: {
		idPrefix: "reminder-message",
		unsavedKey: "reminder",
		heading: "The reminder for guests who haven't answered",
		description:
			"A day after you send an invitation, the guest list shows a Remind button if the guest hasn't answered. It opens WhatsApp with this message.",
		label: "Reminder",
		placeholder: "Dear {guest}, please let us know if you can come. {link}",
		insertLabel: "Add to reminder",
		resetLabel: "Use the starting reminder",
		saveLabel: "Save reminder",
		savedStatus: "Reminder saved.",
		previewHeading: guestName => `How ${guestName} sees the reminder`
	}
};

// The parts a host can drop into the message, with what each becomes.
const parts = [
	{ token: shareMessagePlaceholders.guest, label: "Guest's name" },
	{ token: shareMessagePlaceholders.event, label: "Event title" },
	{ token: shareMessagePlaceholders.link, label: "Their link" }
];

/** The message with each link drawn as a link, as WhatsApp shows it. */
function Linkified({ text }: { text: string }) {
	return text.split(/(https?:\/\/\S+)/g).map((piece, index) =>
		/^https?:\/\//.test(piece) ? (
			<span key={index} className="text-chat-link underline">
				{piece}
			</span>
		) : (
			<Fragment key={index}>{piece}</Fragment>
		)
	);
}

/** Edits the invitation message or the reminder, once for the whole event. */
export function ShareMessageForm({
	kind = "invitation",
	template,
	defaultTemplate,
	eventTitle,
	preview,
	previewIsSample = false,
	language,
	onSave
}: ShareMessageFormProps) {
	const copy = formCopy[kind];
	const textareaId = `${copy.idPrefix}-template`;
	const previewHeadingId = `${copy.idPrefix}-preview-heading`;
	const form = useForm<ShareMessageValues>({
		resolver: zodResolver(shareMessageSchema),
		defaultValues: { template }
	});
	const current = useWatch({ control: form.control, name: "template" });
	const [saved, setSaved] = useState(false);
	useReportUnsaved(copy.unsavedKey, form.formState.isDirty);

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

	/** Puts a part where the cursor is in the message box, or at the end. */
	function insert(token: string) {
		setSaved(false);
		const box = document.getElementById(textareaId);
		const value = form.getValues("template");
		const start = box instanceof HTMLTextAreaElement ? box.selectionStart : value.length;
		const end = box instanceof HTMLTextAreaElement ? box.selectionEnd : value.length;
		form.setValue("template", value.slice(0, start) + token + value.slice(end), {
			shouldDirty: true,
			shouldValidate: form.formState.isSubmitted
		});
		requestAnimationFrame(() => {
			if (!(box instanceof HTMLTextAreaElement)) return;
			box.focus();
			box.setSelectionRange(start + token.length, start + token.length);
		});
	}

	return (
		<div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_23.75rem]">
			<form
				noValidate
				onSubmit={form.handleSubmit(onSubmit)}
				className="bg-card flex flex-col gap-4 rounded-2xl border p-4 sm:p-6"
			>
				<div className="flex flex-col gap-1">
					<h2 className="font-heading text-2xl font-medium">{copy.heading}</h2>
					<p className="text-muted-foreground text-small">{copy.description}</p>
				</div>
				<TextareaField
					control={form.control}
					name="template"
					idPrefix={copy.idPrefix}
					label={copy.label}
					description="Tap a part to add it where your cursor is. If you leave out the link, it goes on a line of its own at the end."
					placeholder={copy.placeholder}
				/>
				<div role="group" aria-label={copy.insertLabel} className="flex flex-wrap gap-1.5">
					{parts.map(part => (
						<Button
							key={part.token}
							type="button"
							variant="outline"
							onClick={() => insert(part.token)}
							className="text-small h-9 px-3"
						>
							<HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-3.5" />
							{part.label}
							<code className="text-small font-mono">{part.token}</code>
						</Button>
					))}
				</div>
				<FieldError errors={[form.formState.errors.root]} />
				<div className="flex flex-wrap items-center justify-between gap-3">
					<Button
						type="button"
						variant="link"
						className="h-6 px-0"
						onClick={() => {
							setSaved(false);
							form.setValue("template", defaultTemplate, { shouldDirty: true });
						}}
					>
						{copy.resetLabel}
					</Button>
					<div className="ml-auto flex items-center gap-3">
						<span role="status" className="text-muted-foreground text-sm">
							{saved ? copy.savedStatus : ""}
						</span>
						<LoadingButton type="submit" loading={form.formState.isSubmitting}>
							{copy.saveLabel}
						</LoadingButton>
					</div>
				</div>
			</form>

			<section aria-labelledby={previewHeadingId} className="flex flex-col gap-3">
				<h2 id={previewHeadingId} className="text-sm font-semibold">
					{copy.previewHeading(preview.guestName)}
				</h2>
				<div className="bg-chat grid gap-3 rounded-2xl border p-4">
					<p
						lang={language}
						className="bg-chat-bubble text-chat-bubble-foreground relative max-w-[92%] justify-self-end rounded-xl rounded-br-xs px-3 pt-2.5 pb-5 text-sm wrap-anywhere whitespace-pre-wrap shadow-xs"
					>
						<Linkified
							text={buildShareMessage({
								template: current,
								guestName: preview.guestName,
								eventTitle,
								link: preview.link
							})}
						/>
						<span aria-hidden="true" className="text-chat-time absolute right-2 bottom-1 text-xs">
							11:42
						</span>
					</p>
				</div>
				<p className="text-muted-foreground text-small">
					{previewIsSample
						? "Filled in with a sample name until you add guests."
						: "Filled in for your first guest."}
				</p>
			</section>
		</div>
	);
}
