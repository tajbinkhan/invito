import { GlobalFonts, type SKRSContext2D, createCanvas, loadImage } from "@napi-rs/canvas";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import {
	type FitLimits,
	type PreviewLine,
	type PreviewRole,
	fitText,
	previewLines
} from "./preview-text";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { OpenInvitationResult } from "@/features/invitations/types/guest-page-content";

// The square picture WhatsApp shows for an invitation link (ADR 0007): the
// design's ornament with the event's names in the card's display font. Drawn
// with @napi-rs/canvas, which shapes Bengali like the browser does. Server
// only: it reads font and background files from disk.

export const invitationImageSize = { width: 1200, height: 1200 };

const assetsDir = join(process.cwd(), "src/features/sharing/assets");

// Background per design: the text-free card with its middle rows removed so
// the top and bottom ornament fill a square (made once from the browser
// render, see ADR 0007).
const backgroundFile = (designId: DesignId) => join(assetsDir, "backgrounds", `${designId}.jpg`);

// Text colours per design, copied from designs.css (--ic-name, --ic-gold and
// the card ink). The server cannot read CSS, so keep the two in step.
const designColours: Record<DesignId, Record<PreviewRole, string>> = {
	"red-and-gold": { name: "#f2d58f", and: "#e6c372", note: "#f6e8cc" },
	"green-arch": { name: "#ecd08a", and: "#dab865", note: "#eee6cf" },
	"ivory-alpona": { name: "#8a1c2b", and: "#a87a24", note: "#3d141b" },
	"navy-jali": { name: "#e8cd8e", and: "#d8b46a", note: "#e9e4d6" },
	jamdani: { name: "#1d5c63", and: "#a8822f", note: "#2b2a27" },
	"nakshi-kantha": { name: "#2c3e7a", and: "#b3262e", note: "#2a2f4a" },
	"blush-florals": { name: "#7a3346", and: "#a9823f", note: "#4a2a31" },
	marigold: { name: "#8c2e0c", and: "#b5561a", note: "#4a2410" },
	confetti: { name: "#c43d4f", and: "#d1573f", note: "#2b2540" },
	"champagne-laurel": { name: "#f0dcae", and: "#d9c08f", note: "#ece4d4" },
	"lilac-ring": { name: "#6a3d7c", and: "#a98345", note: "#3b2a45" }
};

// The card's display faces: Galada on Bengali cards, Cormorant Garamond on
// English ones, with Galada as the fallback for Bengali letters.
const fontFamily: Record<EventLanguage, string> = {
	bn: "Galada",
	en: '"Cormorant Garamond", Galada'
};
const fontWeight: Record<EventLanguage, string> = { bn: "400", en: "600" };

const textWidth = 760;
const centreY = 640;
const lineHeight = 1.3;
// Space above a line, by role, as a share of its font size.
const spaceAbove: Record<PreviewRole, number> = { name: 0.1, and: 0.05, note: 0.35 };
const limits: Record<PreviewRole, FitLimits> = {
	name: { maxWidth: textWidth, maxSize: 180, minSize: 64, wrapBelow: 96, maxLines: 2 },
	and: { maxWidth: textWidth, maxSize: 96, minSize: 40, maxLines: 1 },
	note: { maxWidth: textWidth, maxSize: 64, minSize: 32, maxLines: 2 }
};

// Shown for an unavailable invitation: a design with no words on it.
const unavailableDesign: DesignId = "red-and-gold";

let fontsRegistered = false;

function registerFonts() {
	if (fontsRegistered) return;
	const fonts = join(assetsDir, "fonts");
	GlobalFonts.registerFromPath(join(fonts, "Galada-Regular.ttf"), "Galada");
	GlobalFonts.registerFromPath(
		join(fonts, "CormorantGaramond-SemiBold-latin.woff"),
		"Cormorant Garamond"
	);
	fontsRegistered = true;
}

type PlacedBlock = { role: PreviewRole; size: number; lines: string[] };

function layout(ctx: SKRSContext2D, lines: PreviewLine[], language: EventLanguage): PlacedBlock[] {
	const font = (size: number) => `${fontWeight[language]} ${size}px ${fontFamily[language]}`;
	const measure = (text: string, size: number) => {
		ctx.font = font(size);
		return ctx.measureText(text).width;
	};
	return lines.map(({ role, text }) => ({ role, ...fitText(text, measure, limits[role]) }));
}

function drawText(
	ctx: SKRSContext2D,
	blocks: PlacedBlock[],
	designId: DesignId,
	language: EventLanguage
) {
	const blockHeight = ({ role, size, lines }: PlacedBlock, index: number) =>
		(index === 0 ? 0 : size * spaceAbove[role]) + lines.length * size * lineHeight;
	const total = blocks.reduce((sum, block, index) => sum + blockHeight(block, index), 0);

	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	let y = centreY - total / 2;
	blocks.forEach((block, index) => {
		const { role, size, lines } = block;
		if (index > 0) y += size * spaceAbove[role];
		ctx.font = `${fontWeight[language]} ${size}px ${fontFamily[language]}`;
		ctx.fillStyle = designColours[designId][role];
		for (const line of lines) {
			ctx.fillText(line, invitationImageSize.width / 2, y + (size * lineHeight) / 2);
			y += size * lineHeight;
		}
	});
}

/**
 * The link preview picture for one invitation, as a JPEG. An unavailable
 * invitation gets a design with no words, so the picture says nothing about
 * the guest or the event.
 */
export async function renderInvitationImage(result: OpenInvitationResult): Promise<Buffer> {
	registerFonts();
	const designId = result.status === "available" ? result.page.designId : unavailableDesign;
	const { width, height } = invitationImageSize;
	const canvas = createCanvas(width, height);
	const ctx = canvas.getContext("2d");
	ctx.drawImage(await loadImage(await readFile(backgroundFile(designId))), 0, 0, width, height);

	if (result.status === "available") {
		const { language, card } = result.page;
		drawText(ctx, layout(ctx, previewLines(card), language), designId, language);
	}
	return canvas.encode("jpeg", 82);
}
