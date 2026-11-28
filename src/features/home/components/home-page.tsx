import Link from "next/link";

import { Button } from "@/components/ui/button";

import { Logo } from "@/features/brand/components/logo";
import { designs } from "@/features/designs/components/designs";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import type { DesignId } from "@/features/designs/schemas/design-id";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { faq, occasions } from "@/features/home/utils/home-content";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

const sampleDesignIds: DesignId[] = ["green-arch", "navy-jali", "jamdani"];

// The invented sample content the design picker uses, never a real card.
const sampleContent = buildCardContent(sampleEventDetails("wedding", "en"));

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

export function HomePage() {
	return (
		<>
			<header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-12 sm:px-6 sm:pt-20">
				<Logo />
				<Button variant="ghost" nativeButton={false} render={<Link href="/sign-in" />}>
					Sign in
				</Button>
			</header>

			<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16">
				<section className="flex flex-col items-start gap-6">
					<h1 className="font-heading max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
						Digital invitation cards with RSVPs, sent on WhatsApp
					</h1>
					<p className="text-muted-foreground max-w-xl text-lg">
						Invito turns your wedding, walima or holud into a card each guest opens on their phone,
						addressed to them by name, in Bengali or English. They can add it to their calendar,
						find the venue and tell you if they are coming.
					</p>
					<div className="flex flex-wrap gap-3">
						<Button size="lg" nativeButton={false} render={<Link href="/sign-in" />}>
							Sign in
						</Button>
						<Button
							size="lg"
							variant="outline"
							nativeButton={false}
							render={<Link href="/sign-up" />}
						>
							Create an account
						</Button>
					</div>
				</section>

				<section aria-labelledby="designs-heading" className="flex flex-col gap-6">
					<h2 id="designs-heading" className="font-heading text-2xl font-semibold">
						A few of the designs
					</h2>
					<ul className="grid grid-cols-1 gap-6 sm:grid-cols-3">
						{sampleDesignIds.map(designId => (
							<li key={designId}>
								<figure className="flex flex-col gap-2">
									<InvitationCard
										designId={designId}
										content={sampleContent}
										className="rounded-lg border shadow-sm"
									/>
									<figcaption className="text-muted-foreground text-sm">
										{designs[designId].name}
									</figcaption>
								</figure>
							</li>
						))}
					</ul>
				</section>

				<section aria-labelledby="occasions-heading" className="flex flex-col gap-6">
					<div className="flex flex-col gap-2">
						<h2 id="occasions-heading" className="font-heading text-2xl font-semibold">
							A card for every occasion
						</h2>
						<p className="text-muted-foreground max-w-xl">
							Each event type starts with its own title and greeting, in Bengali or English.
						</p>
					</div>
					<ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
						{occasions.map(occasion => (
							<li key={occasion.type} className="flex flex-col gap-1 rounded-lg border px-4 py-3">
								<span className="font-medium">{occasion.name}</span>
								<span lang="bn" className="text-muted-foreground text-sm">
									{occasion.bengaliName}
								</span>
							</li>
						))}
					</ul>
				</section>

				<section aria-labelledby="how-heading" className="flex flex-col gap-6">
					<h2 id="how-heading" className="font-heading text-2xl font-semibold">
						How it works
					</h2>
					<ol className="grid grid-cols-1 gap-6 sm:grid-cols-3">
						{steps.map((step, index) => (
							<li key={step.title} className="flex flex-col gap-2">
								<span className="text-muted-foreground text-sm font-medium">Step {index + 1}</span>
								<h3 className="font-medium">{step.title}</h3>
								<p className="text-muted-foreground text-sm">{step.body}</p>
							</li>
						))}
					</ol>
				</section>

				<section aria-labelledby="faq-heading" className="flex flex-col gap-6">
					<h2 id="faq-heading" className="font-heading text-2xl font-semibold">
						Questions
					</h2>
					<dl className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
						{faq.map(item => (
							<div key={item.question} className="flex flex-col gap-2">
								<dt className="font-medium">{item.question}</dt>
								<dd className="text-muted-foreground text-sm">{item.answer}</dd>
							</div>
						))}
					</dl>
				</section>
			</main>

			<footer className="border-t">
				<div className="text-muted-foreground mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<p>Invito: digital invitation cards for weddings, walima and holud.</p>
					<nav aria-label="Account">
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
