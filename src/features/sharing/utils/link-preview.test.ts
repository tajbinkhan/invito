import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { describe, expect, it } from "vitest";

import { designIds } from "@/features/designs/schemas/design-id";
import {
	invitationLink,
	invitationMetadata,
	linkPreviewImages
} from "@/features/sharing/utils/link-preview";

const appUrl = "https://invito.test";
const code = "AbCdEfGhIjKlMnOpQrStUv";

const privacy = {
	robots: { index: false, follow: false },
	referrer: "no-referrer"
};

describe("invitationMetadata", () => {
	it("should give an English invitation the guest's title and its design's picture", () => {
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
				locale: "en_US",
				images: [
					{
						url: "https://invito.test/og/navy-jali.png",
						width: 1200,
						height: 630,
						alt: "Walima Invitation"
					}
				]
			}
		});
	});

	// WhatsApp needs og:title, og:description and og:url. Without og:url it
	// falls back to a small thumbnail instead of the large picture.
	it("should give og:url the guest's own invitation link when the invitation is available", () => {
		const page = buildGuestPage({ designId: "navy-jali" });

		const metadata = invitationMetadata({ status: "available", page }, appUrl, code);

		expect(metadata.openGraph?.url).toBe("https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv");
	});

	it("should give the twitter: tags the guest's title and picture, not the site's", () => {
		const page = buildGuestPage({
			designId: "navy-jali",
			guestName: "Rahim Uddin",
			details: { language: "en", title: "Walima Invitation" }
		});

		const metadata = invitationMetadata({ status: "available", page }, appUrl, code);

		expect(metadata.twitter).toMatchObject({
			card: "summary_large_image",
			title: "Rahim Uddin, you're invited to Walima Invitation",
			description: "Saturday, 12 December 2026 · Sample Community Hall",
			images: [expect.objectContaining({ url: "https://invito.test/og/navy-jali.png" })]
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
				locale: "bn_BD",
				images: [expect.objectContaining({ url: "https://invito.test/og/jamdani.png" })]
			}
		});
	});

	it("should give an unavailable invitation generic tags with nobody's name", () => {
		const metadata = invitationMetadata({ status: "unavailable" }, appUrl, code);

		expect(metadata).toEqual({ ...privacy, title: { absolute: "Invitation | Invito" } });
	});
});

describe("linkPreviewImages", () => {
	it("should have a picture under /og for every design", () => {
		expect(Object.keys(linkPreviewImages).sort()).toEqual([...designIds].sort());
		for (const id of designIds) expect(linkPreviewImages[id]).toBe(`/og/${id}.png`);
	});
});

describe("invitationLink", () => {
	it.each([
		["an app URL", "https://invito.test"],
		["an app URL with a trailing slash", "https://invito.test/"]
	])("should give the guest page's full address for %s", (_, url) => {
		expect(invitationLink(url, code)).toBe(
			"https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv"
		);
	});
});
