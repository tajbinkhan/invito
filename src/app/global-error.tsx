"use client";

// Replaces the root layout when it fails, so it brings its own <html>,
// <body>, global styles and fonts. Client Components cannot export metadata,
// so React's <title> names the page.
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";

import { cn } from "@/lib/utils";

import "./globals.css";
import { ErrorScreen } from "@/features/errors/components/error-screen";
import { siteName } from "@/features/seo/utils/site-metadata";

// The heading and text faces from the root layout, with the same variables.
const bodoniHeading = Bodoni_Moda({ subsets: ["latin"], variable: "--font-heading" });

const hankenSans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans" });

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
	return (
		<html
			lang="en"
			className={cn(
				"h-full",
				"antialiased",
				"font-sans",
				hankenSans.variable,
				bodoniHeading.variable
			)}
		>
			<body className="flex min-h-full flex-col">
				<title>{`Something went wrong | ${siteName}`}</title>
				<ErrorScreen error={error} retry={retry} />
			</body>
		</html>
	);
}
