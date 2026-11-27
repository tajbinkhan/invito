import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

const sampleDesigns = [
	{ src: "/designs/green-arch.png", name: "Green arch" },
	{ src: "/designs/navy-jali.png", name: "Navy jali" },
	{ src: "/designs/jamdani.png", name: "Jamdani" }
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

export function HomePage() {
	return (
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-4 py-12 sm:px-6 sm:py-20">
			<header className="flex items-center justify-between">
				<span className="font-heading text-lg font-semibold">Invito</span>
				<Button variant="ghost" nativeButton={false} render={<Link href="/sign-in" />}>
					Sign in
				</Button>
			</header>

			<section className="flex flex-col items-start gap-6">
				<h1 className="max-w-2xl font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
					Personal invitation cards, with RSVPs in one place
				</h1>
				<p className="max-w-xl text-lg text-muted-foreground">
					Invito turns your event into a card each guest opens on their phone, addressed to them by
					name. They can add it to their calendar, find the venue and tell you if they are coming.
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
					{sampleDesigns.map(design => (
						<li key={design.src} className="flex flex-col gap-2">
							<Image
								src={design.src}
								alt={`${design.name} invitation card design`}
								width={1440}
								height={2016}
								sizes="(min-width: 640px) 33vw, 100vw"
								loading="eager"
								className="h-auto w-full rounded-lg border shadow-sm"
							/>
							<span className="text-sm text-muted-foreground">{design.name}</span>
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
							<span className="text-sm font-medium text-muted-foreground">Step {index + 1}</span>
							<h3 className="font-medium">{step.title}</h3>
							<p className="text-sm text-muted-foreground">{step.body}</p>
						</li>
					))}
				</ol>
			</section>
		</main>
	);
}
