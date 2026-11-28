import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";

import { AccountNavSkeleton } from "@/features/auth/components/account-links";
import { AccountNav } from "@/features/auth/components/account-nav";
import { BySession } from "@/features/auth/components/by-session";
import {
	FooterLinks,
	FooterLinksSkeleton,
	MakeCardButton,
	MakeCardButtonSkeleton
} from "@/features/home/components/home-links";
import { HomePage } from "@/features/home/components/home-page";
import { faq } from "@/features/home/utils/home-content";
import { homeJsonLd } from "@/features/home/utils/home-json-ld";
import { JsonLd } from "@/features/seo/components/json-ld";
import {
	siteDescription,
	siteImage,
	siteName,
	siteTitle
} from "@/features/seo/utils/site-metadata";
import { appUrl } from "@/features/sharing/utils/app-url";

export const metadata: Metadata = {
	title: { absolute: siteTitle },
	alternates: { canonical: "/" },
	openGraph: {
		siteName,
		type: "website",
		locale: "en_US",
		alternateLocale: ["bn_BD"],
		url: "/",
		title: siteTitle,
		description: siteDescription,
		images: [siteImage]
	}
};

/** One of two versions by session, inside Suspense with a fallback of the same size. */
function bySession(signedIn: ReactNode, signedOut: ReactNode, fallback: ReactNode) {
	return (
		<Suspense fallback={fallback}>
			<BySession signedIn={signedIn} signedOut={signedOut} />
		</Suspense>
	);
}

export default function Home() {
	return (
		<>
			<JsonLd data={homeJsonLd(appUrl, faq)} />
			<HomePage
				accountNav={
					<Suspense fallback={<AccountNavSkeleton />}>
						<AccountNav />
					</Suspense>
				}
				renderMakeCard={size =>
					bySession(
						<MakeCardButton signedIn size={size} />,
						<MakeCardButton size={size} />,
						<MakeCardButtonSkeleton size={size} />
					)
				}
				footerLinks={bySession(<FooterLinks signedIn />, <FooterLinks />, <FooterLinksSkeleton />)}
			/>
		</>
	);
}
