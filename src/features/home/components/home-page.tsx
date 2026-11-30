import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";

import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

import { SignedOutNav } from "@/features/auth/components/account-links";
import { Logo } from "@/features/brand/components/logo";
import { designs } from "@/features/designs/components/designs";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import { type DesignId, designIds } from "@/features/designs/schemas/design-id";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { GuestPhoneMock } from "@/features/home/components/guest-phone-mock";
import { FooterLinks, MakeCardButton } from "@/features/home/components/home-links";
import { faq, occasions } from "@/features/home/utils/home-content";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

// The invented sample content the design picker uses, never a real card.
const sampleContent = buildCardContent(sampleEventDetails("wedding", "en"));

// The hero's fanned stack: back left, back right, then the front card.
const heroCards: { designId: DesignId; className: string }[] = [
	{ designId: "navy-jali", className: "-translate-x-full translate-y-4.5 -rotate-9" },
	{ designId: "blush-florals", className: "translate-y-5 rotate-8" },
	{ designId: "green-arch", className: "-translate-x-1/2" }
];

const steps = [
	{
		title: "Make the card",
		body: "Pick a design for your wedding, walima, holud, engagement, anniversary or birthday, and fill in the names, date and venue."
	},
	{
		title: "Send each guest their own link",
		body: "Every guest gets a personal invitation addressed to them, ready to send on WhatsApp."
	},
	{
		title: "See who is coming",
		body: "Guests answer from their phone with how many people are coming. You see every answer in one list."
	}
];

const guestFeatures = [
	"Directions to the venue and a calendar file",
	"A countdown to the day, in the event's time zone",
	"RSVP with party size, which they can change or cancel until the deadline",
	"One tap to call the family who invited them"
];

const wrap = "mx-auto w-full max-w-290 px-4 sm:px-6";
const sectionClass = "border-t";
const sectionInner = `${wrap} flex flex-col gap-6 py-12`;
const sectionHeading = "font-heading text-3xl leading-tight font-medium sm:text-4xl";

type HomePageProps = {
	/**
	 * The header's account links. The page passes the session-aware ones; on
	 * their own (as in tests) the sign-in links show.
	 */
	accountNav?: ReactNode;
	/** The Make your card button at a size; Make a new card for a signed-in host. */
	renderMakeCard?: (size: "default" | "lg") => ReactNode;
	/** The footer's links; Your events and New event for a signed-in host. */
	footerLinks?: ReactNode;
};

export function HomePage({
	accountNav = <SignedOutNav />,
	renderMakeCard = size => <MakeCardButton size={size} />,
	footerLinks = <FooterLinks />
}: HomePageProps) {
	return (
		<>
			<header className="bg-background/90 sticky top-0 z-20 border-b backdrop-blur">
				<div className={`${wrap} flex min-h-15 items-center justify-between gap-3`}>
					<Logo />
					<nav aria-label="Account" className="flex items-center gap-2">
						{accountNav}
					</nav>
				</div>
			</header>

			<main className="flex flex-1 flex-col">
				<section className="overflow-x-clip">
					<div
						className={`${wrap} grid items-center gap-12 pt-12 pb-16 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]`}
					>
						<div className="flex flex-col items-start gap-6">
							<p className="text-gold-foreground text-xs font-bold tracking-widest uppercase">
								Weddings · Walima · Holud · Anniversaries
							</p>
							<h1 className="font-heading text-5xl leading-none font-medium tracking-tight text-balance lg:text-6xl">
								An invitation card that greets every guest <em className="text-primary">by name</em>
							</h1>
							<p className="text-muted-foreground max-w-prose text-lg">
								Make your card in Bengali or English, send each guest their own link on WhatsApp,
								and see who is coming and how many they are bringing.
							</p>
							<div className="flex flex-wrap gap-3">
								{renderMakeCard("lg")}
								<Button
									size="lg"
									variant="outline"
									nativeButton={false}
									render={<a href="#what-guests-see" />}
								>
									See what a guest sees
								</Button>
							</div>
							<p className="text-muted-foreground text-sm">
								Guests need no account and no app. The link opens in their phone&apos;s browser.
							</p>
						</div>
						{/* A picture of three designs; the designs section below names them. */}
						<div aria-hidden="true" className="relative mx-auto h-85 w-full max-w-115 sm:h-110">
							{heroCards.map(card => (
								<div
									key={card.designId}
									className={`absolute top-7.5 left-1/2 w-42.5 sm:w-55 ${card.className}`}
								>
									<InvitationCard
										designId={card.designId}
										content={sampleContent}
										className="shadow-xl"
									/>
								</div>
							))}
						</div>
					</div>
				</section>

				<section aria-labelledby="occasions-heading" className={sectionClass}>
					<div className={sectionInner}>
						<div className="flex flex-col gap-2">
							<h2 id="occasions-heading" className={sectionHeading}>
								A card for every occasion
							</h2>
							<p className="text-muted-foreground max-w-xl">
								Each event type starts with its own title and greeting, in Bengali or English.
							</p>
						</div>
						<ul className="flex flex-wrap gap-2.5">
							{occasions.map(occasion => (
								<li
									key={occasion.type}
									className="bg-card border-line-strong flex flex-col rounded-full border px-4.5 py-2.5"
								>
									<span className="font-semibold">{occasion.name}</span>
									<span lang="bn" className="font-bengali text-muted-foreground text-small">
										{occasion.bengaliName}
									</span>
								</li>
							))}
						</ul>
					</div>
				</section>

				<section aria-labelledby="designs-heading" className={sectionClass}>
					<div className={sectionInner}>
						<div className="flex flex-col gap-2">
							<h2 id="designs-heading" className={sectionHeading}>
								Eleven designs, drawn with your details
							</h2>
							<p className="text-muted-foreground max-w-xl">
								Pick a design and fill in a form. The card lays out the names, date and venue for
								you.
							</p>
						</div>
						<ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
							{designIds.map(designId => (
								<li key={designId}>
									<figure className="flex flex-col gap-2">
										<InvitationCard designId={designId} content={sampleContent} />
										<figcaption className="text-muted-foreground text-small font-semibold">
											{designs[designId].name}
										</figcaption>
									</figure>
								</li>
							))}
						</ul>
					</div>
				</section>

				<section aria-labelledby="how-heading" className={sectionClass}>
					<div className={sectionInner}>
						<h2 id="how-heading" className={sectionHeading}>
							How it works
						</h2>
						<ol className="grid grid-cols-1 gap-6 sm:grid-cols-3">
							{steps.map((step, index) => (
								<li key={step.title} className="flex flex-col gap-2">
									<span aria-hidden="true" className="font-heading text-gold text-4xl leading-none">
										{index + 1}
									</span>
									<h3 className="text-lg font-semibold">{step.title}</h3>
									<p className="text-muted-foreground">{step.body}</p>
								</li>
							))}
						</ol>
					</div>
				</section>

				<section
					id="what-guests-see"
					aria-labelledby="guests-see-heading"
					className={`${sectionClass} scroll-mt-16`}
				>
					<div className={`${wrap} grid items-center gap-8 py-12 md:grid-cols-2`}>
						<div className="flex flex-col items-start gap-4">
							<h2 id="guests-see-heading" className={sectionHeading}>
								What your guest sees
							</h2>
							<p className="text-muted-foreground">
								A sealed envelope with their name on the greeting. Inside, the card, the venue and a
								one-tap RSVP.
							</p>
							<ul className="flex flex-col gap-3">
								{guestFeatures.map(feature => (
									<li key={feature} className="flex items-start gap-2.5">
										<HugeiconsIcon
											icon={Tick02Icon}
											strokeWidth={2}
											className="text-success mt-0.5 size-5 shrink-0"
										/>
										{feature}
									</li>
								))}
							</ul>
							{renderMakeCard("default")}
						</div>
						<GuestPhoneMock />
					</div>
				</section>

				<section aria-labelledby="faq-heading" className={sectionClass}>
					<div className={`${sectionInner} max-w-215`}>
						<h2 id="faq-heading" className={sectionHeading}>
							Questions
						</h2>
						<Accordion>
							{faq.map(item => (
								<AccordionItem key={item.question} value={item.question}>
									<AccordionTrigger>{item.question}</AccordionTrigger>
									<AccordionContent>{item.answer}</AccordionContent>
								</AccordionItem>
							))}
						</Accordion>
					</div>
				</section>
			</main>

			<footer className="border-t">
				<div
					className={`${wrap} text-muted-foreground flex flex-col gap-4 pt-8 pb-16 text-sm sm:flex-row sm:items-center sm:justify-between`}
				>
					<p>Invito: digital invitation cards for weddings, walima, holud and anniversaries.</p>
					<nav aria-label="Footer">{footerLinks}</nav>
				</div>
			</footer>
		</>
	);
}
