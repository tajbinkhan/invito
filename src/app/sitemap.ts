import type { MetadataRoute } from "next";

import { appUrl } from "@/features/sharing/utils/app-url";

// The public pages only. Invitations are private links (ADR 0002) and never
// go in here.
export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: new URL("/", appUrl).toString(), changeFrequency: "monthly", priority: 1 },
		{ url: new URL("/sign-up", appUrl).toString(), changeFrequency: "yearly", priority: 0.6 },
		{ url: new URL("/sign-in", appUrl).toString(), changeFrequency: "yearly", priority: 0.3 },
		{ url: new URL("/privacy", appUrl).toString(), changeFrequency: "yearly", priority: 0.2 },
		{ url: new URL("/terms", appUrl).toString(), changeFrequency: "yearly", priority: 0.2 }
	];
}
