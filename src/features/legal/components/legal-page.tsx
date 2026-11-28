import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/features/brand/components/logo";
import { formatLegalDate } from "@/features/legal/utils/format-legal-date";
import { legalDetails } from "@/features/legal/utils/legal-details";

// The same container as the home page's header, sections and footer.
const wrap = "mx-auto w-full max-w-290 px-4 sm:px-6";

/** The underlined link style of the auth pages, for links inside the text. */
export const legalLinkClass = "text-primary font-semibold underline underline-offset-3";

const footerLinkClass = "underline-offset-4 hover:underline";

const footerLinks = [
	{ href: "/", label: "Back to home" },
	{ href: "/privacy", label: "Privacy policy" },
	{ href: "/terms", label: "Terms of service" }
];

/** The contact address from legal-details, as a mailto link. */
export function ContactEmailLink() {
	return (
		<a href={`mailto:${legalDetails.contactEmail}`} className={legalLinkClass}>
			{legalDetails.contactEmail}
		</a>
	);
}

type LegalSectionProps = {
	/** The heading's id; the section is named by its heading. */
	id: string;
	title: string;
	children: ReactNode;
};

/** One titled part of a legal page. */
export function LegalSection({ id, title, children }: LegalSectionProps) {
	return (
		<section aria-labelledby={id} className="flex flex-col gap-3">
			<h2 id={id} className="font-heading text-2xl leading-tight font-medium">
				{title}
			</h2>
			{children}
		</section>
	);
}

/** A bulleted list inside a legal section. */
export function LegalList({ children }: { children: ReactNode }) {
	return <ul className="flex list-disc flex-col gap-2 pl-5">{children}</ul>;
}

type LegalPageProps = {
	title: string;
	/** The opening paragraph under the title. */
	intro: ReactNode;
	children: ReactNode;
};

// The shared frame for the privacy policy and terms of service: the logo, the
// text at a readable width, and links home and between the two pages.
export function LegalPage({ title, intro, children }: LegalPageProps) {
	return (
		<>
			<header className="border-b">
				<div className={`${wrap} flex min-h-15 items-center`}>
					<Logo />
				</div>
			</header>

			<main className="flex flex-1 flex-col">
				<div className={`${wrap} py-12`}>
					<article className="flex max-w-prose flex-col gap-10">
						<header className="flex flex-col gap-3">
							<h1 className="font-heading text-4xl leading-tight font-medium sm:text-5xl">
								{title}
							</h1>
							<p className="text-muted-foreground text-sm">
								Last updated{" "}
								<time dateTime={legalDetails.lastUpdated}>
									{formatLegalDate(legalDetails.lastUpdated)}
								</time>
							</p>
							<p className="text-lg">{intro}</p>
						</header>
						{children}
					</article>
				</div>
			</main>

			<footer className="border-t">
				<div
					className={`${wrap} text-muted-foreground flex flex-col gap-4 pt-8 pb-16 text-sm sm:flex-row sm:items-center sm:justify-between`}
				>
					<p>Invito is run by {legalDetails.operatorName}.</p>
					<nav aria-label="Footer">
						<ul className="flex flex-wrap gap-4">
							{footerLinks.map(link => (
								<li key={link.href}>
									<Link href={link.href} className={footerLinkClass}>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</div>
			</footer>
		</>
	);
}
