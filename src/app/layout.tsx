import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Sans, Montserrat } from "next/font/google";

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

const instrumentSansHeading = Instrument_Sans({ subsets: ["latin"], variable: "--font-heading" });

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"]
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
	themeColor: "#ffffff"
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={cn(
				"h-full",
				"antialiased",
				geistSans.variable,
				geistMono.variable,
				"font-sans",
				montserrat.variable,
				instrumentSansHeading.variable
			)}
		>
			<body className="flex min-h-full flex-col">{children}</body>
		</html>
	);
}
