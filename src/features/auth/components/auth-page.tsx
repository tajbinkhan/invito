import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldSeparator } from "@/components/ui/field";

import { GoogleSignInButton } from "./google-sign-in-button";
import { Logo } from "@/features/brand/components/logo";
import { InvitationCard } from "@/features/designs/components/invitation-card";
import type { DesignId } from "@/features/designs/schemas/design-id";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

type AuthPageProps = {
	title: string;
	description: string;
	// Shows "Sign in with Google" above the form when set.
	googleLabel?: string;
	form: ReactNode;
	footer?: ReactNode;
};

// The invented sample content the design picker uses, never a real card.
const sampleContent = buildCardContent(sampleEventDetails("wedding", "en"));

const fanCards: { designId: DesignId; className: string }[] = [
	{ designId: "navy-jali", className: "-translate-x-full -rotate-8" },
	{ designId: "ivory-alpona", className: "translate-y-4 rotate-7" },
	{ designId: "green-arch", className: "-translate-x-1/2 -translate-y-2" }
];

/** The left panel on wide screens: a fan of designs and one line about the product. */
function AuthArt() {
	return (
		<aside
			aria-hidden="true"
			className="bg-primary text-primary-foreground relative hidden flex-col justify-between gap-10 overflow-hidden p-12 lg:flex"
		>
			<div className="relative h-96">
				{fanCards.map(card => (
					<div key={card.designId} className={`absolute top-6 left-1/2 w-48 ${card.className}`}>
						<InvitationCard
							designId={card.designId}
							content={sampleContent}
							className="rounded-md shadow-2xl"
						/>
					</div>
				))}
			</div>
			<p className="font-heading max-w-sm text-3xl leading-snug italic">
				Every guest opens their own card, addressed to them by name.
			</p>
		</aside>
	);
}

// The shared frame for the sign-in, sign-up and email pages.
export function AuthPage({ title, description, googleLabel, form, footer }: AuthPageProps) {
	return (
		<div className="grid flex-1 lg:grid-cols-2">
			<AuthArt />
			<main className="flex flex-col items-center justify-center gap-6 px-4 py-12">
				<Logo />
				<Card className="w-full max-w-sm">
					<CardHeader>
						<CardTitle>
							<h1 className="font-heading text-3xl font-medium">{title}</h1>
						</CardTitle>
						<CardDescription>{description}</CardDescription>
					</CardHeader>
					<CardContent className="flex flex-col gap-6">
						{googleLabel ? (
							<>
								<GoogleSignInButton label={googleLabel} />
								{/* The label's fill hides the line behind it, so it takes the card's colour. */}
								<FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
									or use your email
								</FieldSeparator>
							</>
						) : null}
						{form}
					</CardContent>
				</Card>
				{footer ? <p className="text-muted-foreground text-sm">{footer}</p> : null}
			</main>
		</div>
	);
}
