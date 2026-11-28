"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useState } from "react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerTitle,
	DrawerTrigger
} from "@/components/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { DetailsTab } from "./details-tab";
import { EventCountdown } from "./event-countdown";
import { RsvpTab } from "./rsvp-tab";
import { cardFontVariables } from "@/features/designs/utils/card-fonts";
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
 * The cream bar at the bottom of the guest page and the drawer it opens. The
 * bar shows the live countdown with a Details button and the RSVP button, or
 * the guest's answer once they have given one. Each button opens the drawer
 * on its tab: Details or RSVP.
 */
export function GuestSheet({ page, text, rsvp, open, onOpenChange }: GuestSheetProps) {
	const [tab, setTab] = useState("details");

	const tabs: SheetTab[] = [
		{ value: "details", label: text.details, content: <DetailsTab page={page} text={text} /> },
		{
			value: "rsvp",
			label: text.rsvp.tab,
			content: <RsvpTab page={page} text={text} rsvp={rsvp} />
		}
	];

	return (
		<Drawer open={open} onOpenChange={next => onOpenChange(next)}>
			<section
				aria-label={text.details}
				className="gp-sheet absolute inset-x-0 bottom-0 mx-auto flex max-w-lg flex-col gap-2.5 rounded-t-[1.25rem] px-4 pt-4 pb-3"
			>
				<EventCountdown startsAt={page.startsAt} language={page.language} />
				<div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-2.5">
					<DrawerTrigger
						render={<Button variant="outline" className={outlineButtonClass} />}
						aria-label={text.showDetails}
						onClick={() => setTab("details")}
					>
						{text.details}
					</DrawerTrigger>
					<DrawerTrigger
						render={
							<Button
								className={cn(
									accentButtonClass,
									rsvp.rsvp ? "text-sm whitespace-nowrap" : undefined
								)}
							/>
						}
						onClick={() => setTab("rsvp")}
					>
						{rsvp.rsvp
							? `${text.rsvp.yourAnswer}: ${rsvpChip(rsvp.rsvp, text.rsvp, page.language)}`
							: rsvp.closed
								? text.rsvp.closedButton
								: text.rsvp.open}
					</DrawerTrigger>
				</div>
			</section>

			{/* The drawer renders outside the page, so it brings the design's
			    palette, the card fonts and the language with it. */}
			<DrawerContent
				lang={page.language}
				className={cn("gp-drawer gp-sheet", `gp-design-${page.designId}`, cardFontVariables)}
			>
				<span
					aria-hidden="true"
					className="gp-handle mx-auto mt-2 mb-1 block h-1 w-10 rounded-full"
				/>
				<DrawerTitle className="sr-only">{page.card.title}</DrawerTitle>
				<Tabs
					value={tab}
					onValueChange={value => setTab(String(value))}
					className="min-h-0 flex-1 px-4"
				>
					<div className="flex items-center gap-1.5">
						<TabsList className={cn(tabsListClass, "grid flex-1 grid-cols-2")}>
							{tabs.map(entry => (
								<TabsTrigger key={entry.value} value={entry.value} className={tabClass}>
									{entry.label}
								</TabsTrigger>
							))}
						</TabsList>
						<DrawerClose
							render={
								<Button
									variant="ghost"
									size="icon"
									aria-label={text.closeDetails}
									className={closeButtonClass}
								/>
							}
						>
							<HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
						</DrawerClose>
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
			</DrawerContent>
		</Drawer>
	);
}
