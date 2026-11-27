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
import { designs } from "@/features/designs/components/designs";
import type { DesignId } from "@/features/designs/schemas/design-id";

type DesignSwitcherProps = {
	designId: DesignId;
	/** What the designs in the picker are filled with. */
	content: CardContent;
	onChange: (designId: DesignId) => Promise<ChooseDesignResult> | void;
};

/** The current design's name, with a dialog to pick another one. */
export function DesignSwitcher({ designId, content, onChange }: DesignSwitcherProps) {
	const [open, setOpen] = useState(false);

	async function choose(next: DesignId): Promise<ChooseDesignResult> {
		const result = (await onChange(next)) ?? { ok: true };
		if (result.ok) setOpen(false);
		return result;
	}

	return (
		<div className="flex flex-wrap items-center gap-3">
			<p className="text-sm font-medium">Design: {designs[designId].name}</p>
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>
					Change design
				</DialogTrigger>
				<DialogContent className="max-h-dvh overflow-y-auto sm:max-w-4xl">
					<DialogHeader>
						<DialogTitle>Change design</DialogTitle>
						<DialogDescription>
							Your wording, date and venue stay the same. Only the look of the card changes.
						</DialogDescription>
					</DialogHeader>
					<DesignPickerForm
						content={content}
						currentDesignId={designId}
						submitLabel="Use this design"
						onChoose={choose}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}
