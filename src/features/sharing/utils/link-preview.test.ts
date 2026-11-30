import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { describe, expect, it } from "vitest";

import {
	eventLinkMetadata,
	eventLinkUrl,
	invitationLink,
	invitationMetadata
} from "@/features/sharing/utils/link-preview";

const appUrl = "https://invito.test";
const code = "AbCdEfGhIjKlMnOpQrStUv";

const privacy = {
	robots: { index: false, follow: false },
	referrer: "no-referrer"
};

describe("invitationMetadata", () => {
	it("should give an English invitation the guest's title in English", () => {
		const page = buildGuestPage({
			designId: "navy-jali",
			guestName: "Rahim Uddin",
			details: { language: "en", title: "Walima Invitation" }
		});

		const metadata = invitationMetadata({ status: "available", page }, appUrl, code);

		expect(metadata).toMatchObject({
			...privacy,
			title: { absolute: "Rahim Uddin, you're invited to Walima Invitation" },
			description: "Saturday, 12 December 2026 · Sample Community Hall",
			openGraph: {
				title: "Rahim Uddin, you're invited to Walima Invitation",
				description: "Saturday, 12 December 2026 · Sample Community Hall",
				type: "website",
				url: "https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv",
				locale: "en_US"
			}
		});
	});

	// The picture comes from src/app/i/[code]/opengraph-image.ts. Images set
	// here would be overridden there, or would show the site's picture on X.
	it("should leave the og:image and twitter:image tags to the generated picture", () => {
		const page = buildGuestPage({ designId: "navy-jali" });

		const metadata = invitationMetadata({ status: "available", page }, appUrl, code);

		expect(metadata.openGraph).not.toHaveProperty("images");
		expect(metadata.twitter).not.toHaveProperty("images");
	});

	// WhatsApp needs og:title, og:description and og:url. Without og:url it
	// falls back to a small thumbnail instead of the large picture.
	it("should give og:url the guest's own invitation link when the invitation is available", () => {
		const page = buildGuestPage({ designId: "navy-jali" });

		const metadata = invitationMetadata({ status: "available", page }, appUrl, code);

		expect(metadata.openGraph?.url).toBe("https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv");
	});

	it("should give the twitter: tags the guest's title, not the site's", () => {
		const page = buildGuestPage({
			designId: "navy-jali",
			guestName: "Rahim Uddin",
			details: { language: "en", title: "Walima Invitation" }
		});

		const metadata = invitationMetadata({ status: "available", page }, appUrl, code);

		expect(metadata.twitter).toMatchObject({
			card: "summary_large_image",
			title: "Rahim Uddin, you're invited to Walima Invitation",
			description: "Saturday, 12 December 2026 · Sample Community Hall"
		});
	});

	it("should write a Bengali invitation's title in Bengali", () => {
		const page = buildGuestPage({
			designId: "jamdani",
			guestName: "রহিম উদ্দিন",
			details: { language: "bn", title: "ওয়ালিমার দাওয়াত" }
		});

		const metadata = invitationMetadata({ status: "available", page }, appUrl, code);

		expect(metadata).toMatchObject({
			title: { absolute: "রহিম উদ্দিন, আপনি আমন্ত্রিত: ওয়ালিমার দাওয়াত" },
			openGraph: {
				title: "রহিম উদ্দিন, আপনি আমন্ত্রিত: ওয়ালিমার দাওয়াত",
				locale: "bn_BD"
			}
		});
	});

	it("should give an unavailable invitation generic tags with nobody's name", () => {
		const metadata = invitationMetadata({ status: "unavailable" }, appUrl, code);

		expect(metadata).toEqual({
			...privacy,
			manifest: null,
			title: { absolute: "Invitation | Invito" }
		});
	});

	// The app manifest is for hosts. Without it Chrome does not offer guests to
	// install Invito from their invitation.
	it.each([
		["available", { status: "available", page: buildGuestPage({ designId: "navy-jali" }) }],
		["unavailable", { status: "unavailable" }]
	] as const)("should leave out the app manifest when the invitation is %s", (_, result) => {
		const metadata = invitationMetadata(result, appUrl, code);

		expect(metadata).toHaveProperty("manifest", null);
	});
});

describe("invitationLink", () => {
	it.each([
		["an app URL", "https://invito.test"],
		["an app URL with a trailing slash", "https://invito.test/"]
	])("should give the guest page's full address for %s", (_, url) => {
		expect(invitationLink(url, code)).toBe("https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv");
	});
});

describe("eventLinkMetadata", () => {
	it("should give the event link the event's title and date in English", () => {
		const page = buildGuestPage({
			designId: "navy-jali",
			guestName: null,
			details: { language: "en", title: "Walima Invitation" }
		});

		const metadata = eventLinkMetadata({ status: "available", page }, appUrl, code);

		expect(metadata).toMatchObject({
			...privacy,
			manifest: null,
			title: { absolute: "Walima Invitation" },
			description: "Saturday, 12 December 2026 · Sample Community Hall",
			openGraph: {
				title: "Walima Invitation",
				description: "Saturday, 12 December 2026 · Sample Community Hall",
				type: "website",
				url: "https://invito.test/e/AbCdEfGhIjKlMnOpQrStUv",
				locale: "en_US"
			},
			twitter: {
				card: "summary_large_image",
				title: "Walima Invitation",
				description: "Saturday, 12 December 2026 · Sample Community Hall"
			}
		});
	});

	it("should write a Bengali event link's tags in Bengali", () => {
		const page = buildGuestPage({
			designId: "jamdani",
			guestName: null,
			details: { language: "bn", title: "ওয়ালিমার দাওয়াত" }
		});

		const metadata = eventLinkMetadata({ status: "available", page }, appUrl, code);

		expect(metadata).toMatchObject({
			title: { absolute: "ওয়ালিমার দাওয়াত" },
			openGraph: { title: "ওয়ালিমার দাওয়াত", locale: "bn_BD" }
		});
	});

	// The picture comes from src/app/e/[code]/opengraph-image.ts.
	it("should leave the og:image and twitter:image tags to the generated picture", () => {
		const page = buildGuestPage({ designId: "navy-jali", guestName: null });

		const metadata = eventLinkMetadata({ status: "available", page }, appUrl, code);

		expect(metadata.openGraph).not.toHaveProperty("images");
		expect(metadata.twitter).not.toHaveProperty("images");
	});

	it("should give an unavailable event link generic tags with no event details", () => {
		expect(eventLinkMetadata({ status: "unavailable" }, appUrl, code)).toEqual({
			...privacy,
			manifest: null,
			title: { absolute: "Invitation | Invito" }
		});
	});
});

describe("eventLinkUrl", () => {
	it.each([
		["an app URL", "https://invito.test"],
		["an app URL with a trailing slash", "https://invito.test/"]
	])("should give the event link's full address for %s", (_, url) => {
		expect(eventLinkUrl(url, code)).toBe("https://invito.test/e/AbCdEfGhIjKlMnOpQrStUv");
	});
});
