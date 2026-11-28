import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// The home page's calls to action, in a version for visitors and one for a
// signed-in host. They read no session themselves; the page picks one.

type MakeCardButtonProps = {
	signedIn?: boolean;
	size?: "default" | "lg";
};

/** Make your card (to sign up), or Make a new card (straight to a new event) for a host. */
export function MakeCardButton({ signedIn = false, size = "default" }: MakeCardButtonProps) {
	return (
		<Button
			size={size}
			nativeButton={false}
			render={<Link href={signedIn ? "/events/new" : "/sign-up"} />}
		>
			{signedIn ? "Make a new card" : "Make your card"}
		</Button>
	);
}

export function MakeCardButtonSkeleton({ size = "default" }: Pick<MakeCardButtonProps, "size">) {
	return (
		<Skeleton className={size === "lg" ? "h-12 w-44 rounded-full" : "h-10 w-40 rounded-full"} />
	);
}

const footerLinkClass = "underline-offset-4 hover:underline";

const legalLinks = [
	{ href: "/privacy", label: "Privacy" },
	{ href: "/terms", label: "Terms" }
];

/**
 * Create an account and Sign in, or Your events and New event for a host,
 * then the Privacy and Terms links for everyone.
 */
export function FooterLinks({ signedIn = false }: { signedIn?: boolean }) {
	const links = [
		...(signedIn
			? [
					{ href: "/events", label: "Your events" },
					{ href: "/events/new", label: "New event" }
				]
			: [
					{ href: "/sign-up", label: "Create an account" },
					{ href: "/sign-in", label: "Sign in" }
				]),
		...legalLinks
	];
	return (
		<ul className="flex flex-wrap gap-x-4 gap-y-2">
			{links.map(link => (
				<li key={link.href}>
					<Link href={link.href} className={footerLinkClass}>
						{link.label}
					</Link>
				</li>
			))}
		</ul>
	);
}

export function FooterLinksSkeleton() {
	return <Skeleton className="h-5 w-48" />;
}
