"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useId, useState } from "react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { DetailsTab } from "./details-tab";
import { EventCountdown } from "./event-countdown";
import { RsvpTab } from "./rsvp-tab";
import type { UseRsvp } from "@/features/guest-page/hooks/use-rsvp";
import { rsvpChip } from "@/features/guest-page/utils/describe-rsvp";
import {
	accentButtonClass,
	closeButtonClass,
	outlineButtonClass,
	tabClass,
	tabsListClass
} from "@/features/guest-page/utils/guest-page-classes";
import type { GuestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

type GuestSheetProps = {
	page: GuestPageContent;
	text: GuestPageText;
	rsvp: UseRsvp;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

type SheetTab = { value: string; label: string; content: ReactNode };

/**
 * The cream panel at the bottom of the guest page. Closed, it shows the live
 * countdown with a Details button and the RSVP button, or the guest's answer
 * once they have given one. Open, it holds the Details and RSVP tabs.
 */
export function GuestSheet({ page, text, rsvp, open, onOpenChange }: GuestSheetProps) {
	const panelId = useId();
	const [tab, setTab] = useState("details");

	const tabs: SheetTab[] = [
		{ value: "details", label: text.details, content: <DetailsTab page={page} text={text} /> },
		{
			value: "rsvp",
			label: text.rsvp.tab,
			content: <RsvpTab page={page} text={text} rsvp={rsvp} />
		}
	];

	function openTo(value: string) {
		setTab(value);
		onOpenChange(true);
	}

	return (
		<section
			aria-label={text.details}
			data-open={open || undefined}
			className="gp-sheet absolute inset-x-0 bottom-0 z-30 mx-auto flex max-w-lg flex-col rounded-t-[1.25rem]"
			onKeyDown={event => {
				if (event.key === "Escape" && open) onOpenChange(false);
			}}
		>
			<span
				aria-hidden="true"
				className="gp-handle mx-auto mt-2 mb-1 block h-1 w-10 rounded-full"
			/>

			{/* Open, the tabs take over, so the bar's buttons would only repeat them. */}
			<div hidden={open} className="flex flex-col gap-2.5 px-4 pt-1 pb-3">
				<EventCountdown startsAt={page.startsAt} language={page.language} />
				<div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-2.5">
					<Button
						variant="outline"
						aria-expanded={open}
						aria-controls={panelId}
						aria-label={text.showDetails}
						className={outlineButtonClass}
						onClick={() => openTo("details")}
					>
						{text.details}
					</Button>
					{rsvp.rsvp ? (
						<Button
							className={cn(accentButtonClass, "text-sm whitespace-nowrap")}
							onClick={() => openTo("rsvp")}
						>
							{text.rsvp.yourAnswer}: {rsvpChip(rsvp.rsvp, text.rsvp, page.language)}
						</Button>
					) : (
						<Button className={accentButtonClass} onClick={() => openTo("rsvp")}>
							{rsvp.closed ? text.rsvp.closedButton : text.rsvp.open}
						</Button>
					)}
				</div>
			</div>

			<div id={panelId} inert={!open} className="gp-sheet-panel flex min-h-0 flex-1 flex-col px-4">
				<Tabs value={tab} onValueChange={value => setTab(String(value))} className="min-h-0 flex-1">
					<div className="flex items-center gap-1.5">
						<TabsList className={cn(tabsListClass, "grid flex-1 grid-cols-2")}>
							{tabs.map(entry => (
								<TabsTrigger key={entry.value} value={entry.value} className={tabClass}>
									{entry.label}
								</TabsTrigger>
							))}
						</TabsList>
						<Button
							variant="ghost"
							size="icon"
							aria-label={text.closeDetails}
							className={closeButtonClass}
							onClick={() => onOpenChange(false)}
						>
							<HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
						</Button>
					</div>
					{tabs.map(entry => (
						<TabsContent
							key={entry.value}
							value={entry.value}
							className="min-h-0 overflow-y-auto pb-8"
						>
							{entry.content}
						</TabsContent>
					))}
				</Tabs>
			</div>
		</section>
	);
}
