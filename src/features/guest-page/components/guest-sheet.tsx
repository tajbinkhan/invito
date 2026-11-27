"use client";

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
	handleButtonClass,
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
 * The panel at the bottom of the guest page. Closed, it shows the date, the
 * live countdown and the RSVP button, or the guest's answer once they have
 * given one. Open, it holds the Details and RSVP tabs.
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
			className="gp-sheet absolute inset-x-0 bottom-0 z-30 mx-auto flex max-w-lg flex-col rounded-t-3xl"
			onKeyDown={event => {
				if (event.key === "Escape" && open) onOpenChange(false);
			}}
		>
			<Button
				variant="ghost"
				aria-expanded={open}
				aria-controls={panelId}
				aria-label={open ? text.closeDetails : text.showDetails}
				className={cn(handleButtonClass, "mx-auto mt-2 h-6 w-24")}
				onClick={() => onOpenChange(!open)}
			>
				<span className="gp-handle block h-1.5 w-10 rounded-full" />
			</Button>

			<div className="flex items-center justify-between gap-3 px-5 pt-1 pb-3">
				<div className="flex min-w-0 flex-col gap-0.5">
					<p className="gp-muted truncate text-sm">{page.card.dateLabel}</p>
					<EventCountdown startsAt={page.startsAt} language={page.language} />
				</div>
				{rsvp.rsvp ? (
					<Button
						size="lg"
						variant="outline"
						className={cn(outlineButtonClass, "shrink-0")}
						onClick={() => openTo("rsvp")}
					>
						<span className="sr-only">{text.rsvp.yourAnswer}: </span>
						{rsvpChip(rsvp.rsvp, text.rsvp, page.language)}
					</Button>
				) : (
					<Button
						size="lg"
						className={cn(accentButtonClass, "shrink-0")}
						onClick={() => openTo("rsvp")}
					>
						{text.rsvp.open}
					</Button>
				)}
			</div>

			<div id={panelId} inert={!open} className="gp-sheet-panel flex min-h-0 flex-1 flex-col px-5">
				<Tabs value={tab} onValueChange={value => setTab(String(value))} className="min-h-0 flex-1">
					<TabsList className={cn(tabsListClass, "w-full")}>
						{tabs.map(entry => (
							<TabsTrigger key={entry.value} value={entry.value} className={tabClass}>
								{entry.label}
							</TabsTrigger>
						))}
					</TabsList>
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
