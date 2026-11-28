import type { Metadata } from "next";

export const siteName = "Invito";

export const siteTitle = "Invito | Digital wedding invitation cards with RSVPs on WhatsApp";

export const siteDescription =
	"Make a digital invitation card for your wedding, walima, gaye holud, engagement, anniversary or birthday, in Bengali or English. Send each guest a personal link on WhatsApp and see every RSVP in one list.";

export const siteKeywords = [
	"digital invitation card",
	"wedding invitation card Bangladesh",
	"online wedding invitation",
	"WhatsApp invitation card",
	"Bengali wedding invitation",
	"walima invitation card",
	"gaye holud invitation card",
	"engagement invitation card",
	"RSVP",
	"ডিজিটাল দাওয়াত কার্ড",
	"বিয়ের দাওয়াত কার্ড",
	"ওয়ালিমার দাওয়াত",
	"গায়ে হলুদের দাওয়াত"
];

/** The picture shown when someone shares a page of the site, 1200 x 630. */
export const siteImage = {
	url: "/og/invito.png",
	width: 1200,
	height: 630,
	alt: "Invito: personal invitation cards with RSVPs on WhatsApp"
};

/** The brand colour of the logo's envelope background. */
export const brandColor = "#8d1b1b";

/**
 * For pages only a signed-in host or an email link reaches. Search engines
 * get nothing useful from them, so they stay out of the index.
 */
export const privatePage = {
	robots: { index: false, follow: false }
} satisfies Metadata;
