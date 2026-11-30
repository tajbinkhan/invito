import type { Metadata } from "next";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import type {
	GuestPageContent,
	OpenInvitationResult
} from "@/features/invitations/types/guest-page-content";

// What WhatsApp (and other apps) show when a host shares an invitation link or
// the event link. The picture is not set here. The opengraph-image.ts beside
// each page (src/app/i/[code] and src/app/e/[code]) draws one with the event's
// names (ADR 0007), and Next.js adds its og:image tags to the page.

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
 * The tags for a page someone shares by its link, with the title, the event's date
 * and venue, and the link itself.
 */
function sharedPageMetadata(page: GuestPageContent, title: string, url: string): Metadata {
	const description = `${page.card.dateLabel} · ${page.card.venueName}`;
	return {
		...privacy,
		...notInstallable,
		// Absolute, so the root layout's "| Invito" template leaves the title as
		// it is.
		title: { absolute: title },
		description,
		openGraph: {
			title,
			description,
			type: "website",
			// WhatsApp needs og:url with og:title and og:description, or it shows a
			// small thumbnail instead of the large picture. It is the link the
			// reader already has in the message, so it gives nothing new away.
			url,
			locale: ogLocales[page.language]
		},
		// Set here too, or the page keeps the site's twitter: tags from the root
		// layout and apps that read them show the site, not the invitation. No
		// twitter:image, so those apps fall back to the og:image picture.
		twitter: { card: "summary_large_image", title, description }
	};
}

/**
 * The guest page's metadata, with the personal title in the event language. An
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
	return sharedPageMetadata(page, title, invitationLink(appUrl, code));
}

/**
 * The event link page's metadata. The title is the event's, never a guest's
 * name, and the privacy tags match the guest page because anyone holding the
 * link can open it. An unavailable event link gets the generic tags.
 */
export function eventLinkMetadata(
	result: OpenInvitationResult,
	appUrl: string,
	code: string
): Metadata {
	if (result.status === "unavailable") return unavailableMetadata;
	return sharedPageMetadata(result.page, result.page.card.title, eventLinkUrl(appUrl, code));
}
