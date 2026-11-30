"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from "@/components/ui/dialog";

import { type ChooseDesignResult, DesignPickerForm } from "./design-picker-form";
import type { CardContent } from "@/features/card-content/types/card-content";
import type { EventType } from "@/features/card-content/types/event-type";
import type { DesignId } from "@/features/designs/schemas/design-id";

type DesignSwitcherProps = {
	designId: DesignId;
	/** What the designs in the picker are filled with. */
	content: CardContent;
	/** Designs made for this event type are shown first. */
	eventType: EventType;
	onChange: (designId: DesignId) => Promise<ChooseDesignResult> | void;
};

/** A Change design button whose dialog shows every design filled with the event's content. */
export function DesignSwitcher({ designId, content, eventType, onChange }: DesignSwitcherProps) {
	const [open, setOpen] = useState(false);

	async function choose(next: DesignId): Promise<ChooseDesignResult> {
		const result = (await onChange(next)) ?? { ok: true };
		if (result.ok) setOpen(false);
		return result;
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>
				Change design
			</DialogTrigger>
			<DialogContent className="sm:max-w-4xl">
				<DialogHeader>
					<DialogTitle>Change design</DialogTitle>
					<DialogDescription>
						Your wording, date and venue stay the same. Only the look of the card changes.
					</DialogDescription>
				</DialogHeader>
				<DesignPickerForm
					content={content}
					eventType={eventType}
					currentDesignId={designId}
					submitLabel="Use this design"
					onChoose={choose}
				/>
			</DialogContent>
		</Dialog>
	);
}
