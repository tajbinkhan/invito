import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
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
	/** A small status pill over the title, such as "Email sent". */
	badge?: { label: string; variant: "info" | "success" };
	// Shows "Sign in with Google" above the form when set.
	googleLabel?: string;
	form: ReactNode;
	footer?: ReactNode;
};

// The invented sample content the design picker uses, never a real card.
const sampleContent = buildCardContent(sampleEventDetails("wedding", "en"));

// Back left, back right, then the front card.
const fanCards: { designId: DesignId; className: string }[] = [
	{ designId: "red-and-gold", className: "-translate-x-full -rotate-8" },
	{ designId: "ivory-alpona", className: "rotate-7" },
	{ designId: "green-arch", className: "-translate-x-1/2 -translate-y-2.5" }
];

/** The left panel on wide screens: the logo, a fan of designs and one line about the product. */
function AuthArt() {
	return (
		<aside
			aria-hidden="true"
			className="bg-auth-art text-auth-art-foreground relative hidden flex-col justify-between overflow-hidden p-12 lg:flex"
		>
			<Logo className="text-auth-art-foreground self-start" />
			<div className="relative h-105">
				{fanCards.map(card => (
					<div key={card.designId} className={`absolute top-5 left-1/2 w-52.5 ${card.className}`}>
						<InvitationCard
							designId={card.designId}
							content={sampleContent}
							className="shadow-2xl"
						/>
					</div>
				))}
			</div>
			<p className="font-heading max-w-xs text-2xl leading-snug italic">
				Every guest opens their own card, addressed to them by name.
			</p>
		</aside>
	);
}

// The shared frame for the sign-in, sign-up and email pages.
export function AuthPage({ title, description, badge, googleLabel, form, footer }: AuthPageProps) {
	return (
		<div className="grid min-h-dvh flex-1 lg:grid-cols-2">
			<AuthArt />
			<main className="flex flex-col items-center justify-center gap-6 px-4 pt-8 pb-12">
				<Logo />
				<div className="grid w-full max-w-100 gap-6">
					<div className="flex flex-col items-start gap-2">
						{badge ? (
							<Badge variant={badge.variant} dot={badge.variant === "success"}>
								{badge.label}
							</Badge>
						) : null}
						<h1 className="font-heading text-4xl leading-tight font-medium">{title}</h1>
						<p className="text-muted-foreground">{description}</p>
					</div>
					{googleLabel ? (
						<>
							<GoogleSignInButton label={googleLabel} />
							<FieldSeparator>or use your email</FieldSeparator>
						</>
					) : null}
					{form}
					{footer ? <p className="text-muted-foreground text-center">{footer}</p> : null}
				</div>
			</main>
		</div>
	);
}
