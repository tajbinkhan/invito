import { Amiri, Aref_Ruqaa, Cormorant_Garamond, Galada, Noto_Serif_Bengali } from "next/font/google";

import { cn } from "@/lib/utils";

// The card faces (spec: Designs). Loaded once here and applied only on the
// card element, so pages without a card do not download them. card.css reads
// the CSS variables.

const serifBengali = Noto_Serif_Bengali({
	subsets: ["bengali", "latin"],
	variable: "--font-card-serif",
	display: "swap"
});

const galada = Galada({
	weight: "400",
	subsets: ["bengali", "latin"],
	variable: "--font-card-display",
	display: "swap"
});

const amiri = Amiri({
	weight: ["400", "700"],
	subsets: ["arabic"],
	variable: "--font-card-arabic",
	display: "swap",
	preload: false
});

const arefRuqaa = Aref_Ruqaa({
	weight: ["400", "700"],
	subsets: ["arabic"],
	variable: "--font-card-bismillah",
	display: "swap",
	preload: false
});

const cormorant = Cormorant_Garamond({
	weight: ["500", "600", "700"],
	subsets: ["latin"],
	variable: "--font-card-latin-display",
	display: "swap",
	preload: false
});

/** Class names that define every card font variable. Put them on the card element. */
export const cardFontVariables = cn(
	serifBengali.variable,
	galada.variable,
	amiri.variable,
	arefRuqaa.variable,
	cormorant.variable
);
