import type { Metadata } from "next";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { OpenInvitationResult } from "@/features/invitations/types/guest-page-content";

// What WhatsApp (and other apps) show when a host shares an invitation link.
// Cards are drawn by the browser, not as images on the server (ADR 0005), so
// each design has one fixed picture in public/og/. The pictures show only the
// design's ornament and colours, never a name.

/** The fixed link preview picture of each design, 1200 x 630. */
export const linkPreviewImages: Record<DesignId, string> = {
	"red-and-gold": "/og/red-and-gold.png",
	"green-arch": "/og/green-arch.png",
	"ivory-alpona": "/og/ivory-alpona.png",
	"navy-jali": "/og/navy-jali.png",
	jamdani: "/og/jamdani.png",
	"nakshi-kantha": "/og/nakshi-kantha.png",
	"blush-florals": "/og/blush-florals.png"
};

const ogLocales: Record<EventLanguage, string> = { bn: "bn_BD", en: "en_US" };

const invitedTitle: Record<EventLanguage, (guestName: string, title: string) => string> = {
	bn: (guestName, title) => `${guestName}, আপনি আমন্ত্রিত: ${title}`,
	en: (guestName, title) => `${guestName}, you're invited to ${title}`
};

// The code in the URL is the guest's only credential (ADR 0002): keep the
// page out of search engines and never send the URL on as a referrer.
const privacy = {
	robots: { index: false, follow: false },
	referrer: "no-referrer"
} satisfies Metadata;

/** A guest's full invitation link, from the app's own URL. */
export function invitationLink(appUrl: string, code: string): string {
	return new URL(`/i/${code}`, appUrl).toString();
}

/**
 * The guest page's metadata: the personal title in the event language and the
 * design's picture. An unavailable invitation gets generic tags, so the link
 * says nothing about the guest or the event.
 */
export function invitationMetadata(
	result: OpenInvitationResult,
	appUrl: string,
	code: string
): Metadata {
	if (result.status === "unavailable")
		return { ...privacy, title: { absolute: "Invitation | Invito" } };

	const { page } = result;
	const title = invitedTitle[page.language](page.guestName, page.card.title);
	const description = `${page.card.dateLabel} · ${page.card.venueName}`;
	const image = {
		url: new URL(linkPreviewImages[page.designId], appUrl).toString(),
		width: 1200,
		height: 630,
		alt: page.card.title
	};
	return {
		...privacy,
		// Absolute, so the root layout's "| Invito" template leaves the guest's
		// title as it is.
		title: { absolute: title },
		description,
		openGraph: {
			title,
			description,
			type: "website",
			// WhatsApp needs og:url with og:title and og:description, or it shows a
			// small thumbnail instead of the large picture. It is the link the guest
			// already has in the message, so it gives nothing new away.
			url: invitationLink(appUrl, code),
			locale: ogLocales[page.language],
			images: [image]
		},
		// Set here too, or the page keeps the site's twitter: tags from the root
		// layout and apps that read them show the site, not the invitation.
		twitter: { card: "summary_large_image", title, description, images: [image] }
	};
}
