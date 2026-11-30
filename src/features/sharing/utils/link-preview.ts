import type { Metadata } from "next";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { OpenInvitationResult } from "@/features/invitations/types/guest-page-content";

// What WhatsApp (and other apps) show when a host shares an invitation link.
// The picture is not set here: src/app/i/[code]/opengraph-image.ts draws one
// per invitation with the event's names (ADR 0007), and Next.js adds its
// og:image tags to the page.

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

// The app manifest (src/app/manifest.ts) is for hosts. Next.js links it from
// every page, and with it Chrome offers to install Invito. A guest only came
// to answer one invitation, so their page drops the link.
const notInstallable = { manifest: null } satisfies Metadata;

/** A guest's full invitation link, from the app's own URL. */
export function invitationLink(appUrl: string, code: string): string {
	return new URL(`/i/${code}`, appUrl).toString();
}

/** An event link's full address (ADR 0008), from the app's own URL. */
export function eventLinkUrl(appUrl: string, code: string): string {
	return new URL(`/e/${code}`, appUrl).toString();
}

const unavailableMetadata = {
	...privacy,
	...notInstallable,
	title: { absolute: "Invitation | Invito" }
} satisfies Metadata;

/**
 * The event link page's metadata: the event's title, with the same privacy
 * tags as the guest page, because anyone holding the link can open it.
 */
export function eventLinkMetadata(result: OpenInvitationResult): Metadata {
	if (result.status === "unavailable") return unavailableMetadata;
	return { ...privacy, ...notInstallable, title: { absolute: result.page.card.title } };
}

/**
 * The guest page's metadata: the personal title in the event language. An
 * unavailable invitation gets generic tags, so the link says nothing about the
 * guest or the event.
 */
export function invitationMetadata(
	result: OpenInvitationResult,
	appUrl: string,
	code: string
): Metadata {
	if (result.status === "unavailable") return unavailableMetadata;

	const { page } = result;
	// openInvitation always names the guest; only the event link has no name.
	const title =
		page.guestName === null
			? page.card.title
			: invitedTitle[page.language](page.guestName, page.card.title);
	const description = `${page.card.dateLabel} · ${page.card.venueName}`;
	return {
		...privacy,
		...notInstallable,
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
			locale: ogLocales[page.language]
		},
		// Set here too, or the page keeps the site's twitter: tags from the root
		// layout and apps that read them show the site, not the invitation. No
		// twitter:image, so those apps fall back to the og:image picture.
		twitter: { card: "summary_large_image", title, description }
	};
}
