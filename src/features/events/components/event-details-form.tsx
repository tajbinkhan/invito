"use client";

import { InformationCircleIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useState } from "react";
import type { DefaultValues } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import {
	CardExtrasFields,
	DateTimeFields,
	RsvpFields,
	VenueFields,
	WordingFields
} from "./event-form-sections";
import { EventPreview } from "./event-preview";
import { HonoreeFields } from "./honoree-fields";
import { InviterFields } from "./inviter-fields";
import { designs } from "@/features/designs/components/designs";
import type { DesignId } from "@/features/designs/schemas/design-id";
import {
	type SaveResult,
	useEventDetailsForm
} from "@/features/events/hooks/use-event-details-form";
import type { EventDetails, EventDetailsInput } from "@/features/invitations/schemas/event-schemas";
import { useReportUnsaved } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

export type { SaveResult } from "@/features/events/hooks/use-event-details-form";

type EventDetailsFormProps = {
	defaultValues: DefaultValues<EventDetailsInput>;
	designId: DesignId;
	submitLabel: string;
	/** Saves the details; the form shows any errors it returns. */
	onSave: (details: EventDetails) => Promise<SaveResult>;
	/** Shown after a save that stays on this page. */
	savedMessage?: string;
	/** Shown over the sections, such as "this event is published". */
	notice?: ReactNode;
	/**
	 * The design switcher. It sits beside the form, not in it: its dialog has a
	 * form of its own that must not submit this one.
	 */
	designAction?: ReactNode;
};

const sections = [
	{ id: "wording", title: "Wording and honorees" },
	{ id: "when-where", title: "Date and venue" },
	{ id: "inviters", title: "Inviters" },
	{ id: "extras", title: "Note and RSVP" }
] as const;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
	return (
		<section
			id={`section-${id}`}
			aria-labelledby={`section-${id}-heading`}
			className="bg-card flex scroll-mt-32 flex-col gap-4 rounded-2xl border p-4 sm:p-6"
		>
			<h2 id={`section-${id}-heading`} className="font-heading text-2xl font-medium">
				{title}
			</h2>
			{children}
		</section>
	);
}

/**
 * The whole event form on one page, in four sections, with the live card
 * beside it, for editing an event. The save bar appears once something
 * changes. The create flow shows the same sections in steps instead.
 */
export function EventDetailsForm({
	defaultValues,
	designId,
	submitLabel,
	onSave,
	savedMessage,
	notice,
	designAction
}: EventDetailsFormProps) {
	const { form, save, justSaved } = useEventDetailsForm({ defaultValues, onSave });
	const { control } = form;
	const eventType = defaultValues.eventType ?? "other";
	const rootError = form.formState.errors.root;
	const dirty = form.formState.isDirty;
	const [confirmDiscard, setConfirmDiscard] = useState(false);
	const [peekOpen, setPeekOpen] = useState(false);
	useReportUnsaved("details", dirty);

	const designName = `${designs[designId].name} design`;
	const wordingTitle = eventType === "other" ? "Wording" : "Wording and honorees";

	return (
		<div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
			<form
				noValidate
				onSubmit={form.handleSubmit(async values => {
					const result = await save(values);
					// What was saved is the new starting point, so the form is no longer unsaved.
					if (result.ok) form.reset(form.getValues());
				})}
				className="flex min-w-0 flex-col gap-6"
			>
				{notice}

				{/* Below lg the card is not beside the form, so a sticky bar opens it. */}
				<div className="bg-card shadow-soft sticky top-16 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border px-3 py-2.5 lg:hidden">
					<p className="text-muted-foreground text-small me-auto max-sm:basis-full">{designName}</p>
					<Button type="button" variant="outline" size="sm" onClick={() => setPeekOpen(true)}>
						<HugeiconsIcon icon={ViewIcon} strokeWidth={2} data-icon="inline-start" />
						See your card
					</Button>
				</div>

				<nav
					aria-label="Form sections"
					className="-m-1 flex [scrollbar-width:none] gap-1.5 overflow-x-auto p-1 max-sm:mask-r-from-88% [&::-webkit-scrollbar]:hidden"
				>
					{sections.map(section => (
						<Button
							key={section.id}
							variant="outline"
							size="sm"
							nativeButton={false}
							className="shrink-0"
							render={<a href={`#section-${section.id}`} />}
						>
							{section.id === "wording" ? wordingTitle : section.title}
						</Button>
					))}
				</nav>

				<Section id="wording" title={wordingTitle}>
					<WordingFields control={control} />
					<HonoreeFields control={control} eventType={eventType} />
				</Section>
				<Section id="when-where" title="Date and venue">
					<DateTimeFields control={control} language={defaultValues.language} />
					<VenueFields control={control} />
				</Section>
				<Section id="inviters" title="Inviters">
					<InviterFields control={control} />
				</Section>
				<Section id="extras" title="Note and RSVP">
					<CardExtrasFields control={control} />
					<RsvpFields control={control} />
				</Section>

				<p role="status" className="text-success text-sm font-semibold empty:hidden">
					{justSaved && savedMessage && !dirty ? savedMessage : ""}
				</p>

				{dirty ? (
					<div className="bg-card shadow-soft sticky bottom-0 z-15 flex flex-wrap items-center gap-3 rounded-t-2xl border px-4 py-3">
						<p className="me-auto font-semibold">Unsaved changes</p>
						{rootError ? <FieldError errors={[rootError]} className="basis-full" /> : null}
						<Button type="button" variant="ghost" onClick={() => setConfirmDiscard(true)}>
							Discard
						</Button>
						<LoadingButton type="submit" loading={form.formState.isSubmitting}>
							{submitLabel}
						</LoadingButton>
					</div>
				) : null}
			</form>

			<aside aria-label="Your card" className="hidden flex-col gap-3 lg:sticky lg:top-21 lg:flex">
				<div className="flex items-center justify-between gap-3">
					<h2 className="text-sm font-semibold">Your card</h2>
					{designAction}
				</div>
				<EventPreview control={control} designId={designId} />
				<p className="text-muted-foreground text-small">
					{designName}. The card updates as you type.
				</p>
			</aside>

			<Dialog open={peekOpen} onOpenChange={setPeekOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Your card</DialogTitle>
						<DialogDescription>
							{designName}. This is how it looks with what you have typed so far.
						</DialogDescription>
					</DialogHeader>
					<div className="mx-auto w-full max-w-90">
						<EventPreview control={control} designId={designId} />
					</div>
					<div className="flex flex-wrap justify-end gap-3">
						{designAction}
						<Button type="button" onClick={() => setPeekOpen(false)}>
							Back to editing
						</Button>
					</div>
				</DialogContent>
			</Dialog>

			<AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Discard your changes?</AlertDialogTitle>
						<AlertDialogDescription>
							Your edits to this event since the last save are thrown away. The saved event stays as
							it was.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<Button
							variant="destructive"
							onClick={() => {
								form.reset();
								setConfirmDiscard(false);
							}}
						>
							Discard changes
						</Button>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

/** The note over the edit form while an event is published. */
export function PublishedNotice() {
	return (
		<Alert variant="info">
			<HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
			<AlertDescription>
				This event is published. Saved changes show to guests straight away.
			</AlertDescription>
		</Alert>
	);
}
