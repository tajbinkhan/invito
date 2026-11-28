import type { Metadata } from "next";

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

export default function Home() {
	return (
		<>
			<JsonLd data={homeJsonLd(appUrl, faq)} />
			<HomePage />
		</>
	);
}
