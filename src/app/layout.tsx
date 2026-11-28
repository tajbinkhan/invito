import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Geist_Mono, Hanken_Grotesk, Hind_Siliguri } from "next/font/google";

import { cn } from "@/lib/utils";

import "./globals.css";
import {
	siteDescription,
	siteImage,
	siteKeywords,
	siteName,
	siteTitle
} from "@/features/seo/utils/site-metadata";
import { appUrl } from "@/features/sharing/utils/app-url";

// Display serif for headings, a plain sans for text, and a Bengali face for
// Bengali names and titles on the host's screens. Cards load their own fonts.
const bodoniHeading = Bodoni_Moda({ subsets: ["latin"], variable: "--font-heading" });

const hankenSans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans" });

const hindSiliguri = Hind_Siliguri({
	subsets: ["bengali", "latin"],
	weight: ["400", "500", "600"],
	variable: "--font-bengali"
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"]
});

// Defaults for every page. Pages set their own title (the template adds
// "| Invito"), and public pages set their canonical URL.
export const metadata: Metadata = {
	metadataBase: new URL(appUrl),
	title: { default: siteTitle, template: `%s | ${siteName}` },
	description: siteDescription,
	applicationName: siteName,
	keywords: siteKeywords,
	creator: siteName,
	publisher: siteName,
	formatDetection: { telephone: false, email: false, address: false },
	openGraph: {
		siteName,
		type: "website",
		locale: "en_US",
		alternateLocale: ["bn_BD"],
		title: siteTitle,
		description: siteDescription,
		images: [siteImage]
	},
	// Only the card type: X falls back to the og: tags, so the guest page's
	// personal title and design picture show there too.
	twitter: { card: "summary_large_image" },
	appleWebApp: { title: siteName, capable: true, statusBarStyle: "default" }
};

export const viewport: Viewport = {
	themeColor: "#fbf8f6"
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={cn(
				"h-full",
				"antialiased",
				geistMono.variable,
				"font-sans",
				hankenSans.variable,
				bodoniHeading.variable,
				hindSiliguri.variable
			)}
		>
			<body className="flex min-h-full flex-col" suppressHydrationWarning>
				{children}
			</body>
		</html>
	);
}
