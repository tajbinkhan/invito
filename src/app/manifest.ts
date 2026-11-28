import type { MetadataRoute } from "next";

import { brandColor, siteDescription, siteName } from "@/features/seo/utils/site-metadata";

// Lets a host add Invito to the phone's home screen. It opens on the events
// list, which sends a signed-out host to sign in.
export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "Invito: digital invitation cards",
		short_name: siteName,
		description: siteDescription,
		id: "/",
		start_url: "/events",
		scope: "/",
		display: "standalone",
		background_color: "#ffffff",
		theme_color: brandColor,
		lang: "en",
		categories: ["lifestyle", "social"],
		icons: [
			{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
			{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
			{
				src: "/icons/icon-maskable-512.png",
				sizes: "512x512",
				type: "image/png",
				purpose: "maskable"
			}
		]
	};
}
