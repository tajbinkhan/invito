import type { FaqItem } from "./home-content";
import type { JsonLdData } from "@/features/seo/components/json-ld";
import { siteDescription, siteName } from "@/features/seo/utils/site-metadata";

/**
 * The home page's structured data: the site, the organisation behind it, the
 * web app and its FAQ. URLs are absolute, built from the app's own URL.
 */
export function homeJsonLd(appUrl: string, faq: FaqItem[]): JsonLdData {
	const home = new URL("/", appUrl).toString();
	const organizationId = `${home}#organization`;

	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Organization",
				"@id": organizationId,
				name: siteName,
				url: home,
				logo: new URL("/icons/icon-512.png", appUrl).toString()
			},
			{
				"@type": "WebSite",
				"@id": `${home}#website`,
				name: siteName,
				url: home,
				inLanguage: "en",
				publisher: { "@id": organizationId }
			},
			{
				"@type": "WebApplication",
				name: siteName,
				url: home,
				description: siteDescription,
				applicationCategory: "LifestyleApplication",
				operatingSystem: "Any",
				browserRequirements: "Requires a modern web browser",
				inLanguage: ["en", "bn"],
				publisher: { "@id": organizationId }
			},
			{
				"@type": "FAQPage",
				mainEntity: faq.map(item => ({
					"@type": "Question",
					name: item.question,
					acceptedAnswer: { "@type": "Answer", text: item.answer }
				}))
			}
		]
	};
}
