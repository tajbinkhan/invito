import type { MetadataRoute } from "next";

import { appUrl } from "@/features/sharing/utils/app-url";

// Host pages need a session, and the email link pages need a token, so
// crawlers have nothing to read there. /i/ stays crawlable on purpose: the
// WhatsApp and Facebook link preview bots read its tags, and the page itself
// says noindex.
export default function robots(): MetadataRoute.Robots {
	return {
		rules: {
			userAgent: "*",
			allow: "/",
			disallow: [
				"/api/",
				"/events",
				"/account",
				"/check-email",
				"/email-verified",
				"/email-change",
				"/reset-password"
			]
		},
		sitemap: new URL("/sitemap.xml", appUrl).toString(),
		host: new URL(appUrl).origin
	};
}
