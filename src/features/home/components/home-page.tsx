import Link from "next/link";

import { Button } from "@/components/ui/button";

import { Logo } from "@/features/brand/components/logo";
import { designs } from "@/features/designs/components/designs";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import { type DesignId, designIds } from "@/features/designs/schemas/design-id";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { faq, occasions } from "@/features/home/utils/home-content";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

// The invented sample content the design picker uses, never a real card.
const sampleContent = buildCardContent(sampleEventDetails("wedding", "en"));

// The hero's fanned stack: back left, back right, then the front card.
const heroCards: { designId: DesignId; className: string }[] = [
	{ designId: "navy-jali", className: "-translate-x-full -rotate-8" },
	{ designId: "blush-florals", className: "translate-y-4 rotate-7" },
	{ designId: "green-arch", className: "-translate-x-1/2 -translate-y-2" }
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

const sectionClass = "border-t";
const sectionInner = "mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6";
const sectionHeading = "font-heading text-3xl font-medium sm:text-4xl";

export function HomePage() {
	return (
		<>
			<header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-8 sm:px-6">
				<Logo />
				<nav aria-label="Account" className="flex items-center gap-2">
					<Button variant="ghost" nativeButton={false} render={<Link href="/sign-in" />}>
						Sign in
					</Button>
					<Button className="max-sm:hidden" nativeButton={false} render={<Link href="/sign-up" />}>
						Create an account
					</Button>
				</nav>
			</header>

			<main className="flex flex-1 flex-col">
				<section className="overflow-x-clip">
					<div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:grid-cols-2">
						<div className="flex flex-col items-start gap-6">
							<p className="text-gold-foreground text-xs font-bold tracking-widest uppercase">
								Weddings · Walima · Holud · Anniversaries
							</p>
							<h1 className="font-heading text-5xl leading-none font-medium tracking-tight text-balance sm:text-6xl">
								An invitation card that greets every guest <em className="text-primary">by name</em>
							</h1>
							<p className="text-muted-foreground max-w-xl text-lg">
								Invito turns your wedding, walima or holud into a card each guest opens on their
								phone, addressed to them by name, in Bengali or English. They can add it to their
								calendar, find the venue and tell you if they are coming.
							</p>
							<div className="flex flex-wrap gap-3">
								<Button size="lg" nativeButton={false} render={<Link href="/sign-up" />}>
									Make your card
								</Button>
								<Button
									size="lg"
									variant="outline"
									nativeButton={false}
									render={<Link href="/sign-in" />}
								>
									Sign in
								</Button>
							</div>
							<p className="text-muted-foreground text-sm">
								Guests need no account and no app. The link opens in their phone&apos;s browser.
							</p>
						</div>
						{/* A picture of three designs; the designs section below names them. */}
						<div aria-hidden="true" className="relative mx-auto h-96 w-full max-w-md sm:h-112">
							{heroCards.map(card => (
								<div
									key={card.designId}
									className={`absolute top-6 left-1/2 w-40 sm:w-52 ${card.className}`}
								>
									<InvitationCard
										designId={card.designId}
										content={sampleContent}
										className="rounded-md shadow-xl"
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
						<ul className="flex flex-wrap gap-3">
							{occasions.map(occasion => (
								<li
									key={occasion.type}
									className="bg-card border-control flex flex-col rounded-full border px-5 py-2"
								>
									<span className="font-semibold">{occasion.name}</span>
									<span lang="bn" className="font-bengali text-muted-foreground text-sm">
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
								Seven designs, drawn with your details
							</h2>
							<p className="text-muted-foreground max-w-xl">
								Pick a design and fill in a form. The card lays out the names, date and venue for
								you.
							</p>
						</div>
						<ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
							{designIds.map(designId => (
								<li key={designId}>
									<figure className="flex flex-col gap-2">
										<InvitationCard
											designId={designId}
											content={sampleContent}
											className="rounded-md shadow-sm"
										/>
										<figcaption className="text-muted-foreground text-sm font-semibold">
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
						<ol className="grid grid-cols-1 gap-8 sm:grid-cols-3">
							{steps.map((step, index) => (
								<li key={step.title} className="flex flex-col gap-2">
									<span aria-hidden="true" className="font-heading text-gold text-5xl leading-none">
										{index + 1}
									</span>
									<h3 className="text-lg font-semibold">{step.title}</h3>
									<p className="text-muted-foreground">{step.body}</p>
								</li>
							))}
						</ol>
					</div>
				</section>

				<section aria-labelledby="faq-heading" className={sectionClass}>
					<div className={sectionInner}>
						<h2 id="faq-heading" className={sectionHeading}>
							Questions
						</h2>
						<dl className="grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
							{faq.map(item => (
								<div key={item.question} className="flex flex-col gap-2">
									<dt className="text-lg font-semibold">{item.question}</dt>
									<dd className="text-muted-foreground">{item.answer}</dd>
								</div>
							))}
						</dl>
					</div>
				</section>
			</main>

			<footer className="border-t">
				<div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<p>Invito: digital invitation cards for weddings, walima, holud and anniversaries.</p>
					<nav aria-label="Footer">
						<ul className="flex gap-4">
							<li>
								<Link href="/sign-up" className="underline-offset-4 hover:underline">
									Create an account
								</Link>
							</li>
							<li>
								<Link href="/sign-in" className="underline-offset-4 hover:underline">
									Sign in
								</Link>
							</li>
						</ul>
					</nav>
				</div>
			</footer>
		</>
	);
}
