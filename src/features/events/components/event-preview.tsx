"use client";

import { type Control, useWatch } from "react-hook-form";

import { InvitationCard } from "@/features/designs/components/invitation-card";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { EventDetails, EventDetailsInput } from "@/features/invitations/schemas/event-schemas";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

type EventPreviewProps = {
	control: Control<EventDetailsInput>;
	designId: DesignId;
};

/** The card as it looks with the form's current values. Updates as the host types. */
export function EventPreview({ control, designId }: EventPreviewProps) {
	// The form starts with every field set, so the watched values have the full
	// shape; buildCardContent leaves lines empty while they are unfinished.
	const values = useWatch({ control }) as EventDetails;
	const content = buildCardContent(values);

	return (
		<section aria-label="Card preview" className="flex flex-col gap-3">
			<h2 className="text-sm font-medium text-muted-foreground">Preview</h2>
			<InvitationCard designId={designId} content={content} className="rounded-xl shadow-md" />
		</section>
	);
}
