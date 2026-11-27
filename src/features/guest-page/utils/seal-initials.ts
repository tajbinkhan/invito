import type { CardHonorees } from "@/features/card-content/types/card-content";

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

// The first letter as the reader sees it. A Bengali letter keeps its vowel
// sign ("সা", "কৃ"), which slicing the string by code unit would split.
function firstLetter(name: string): string {
	const trimmed = name.trim();
	if (trimmed === "") return "";
	const [first] = graphemes.segment(trimmed);
	return first.segment.toLocaleUpperCase();
}

function honoreeNames(honorees: CardHonorees): string[] {
	switch (honorees.kind) {
		case "couple":
			return [honorees.first.name, honorees.second.name];
		case "pair":
			return [honorees.first, honorees.second];
		case "person":
			return [honorees.name];
		case "none":
			return [];
	}
}

/**
 * The honorees' initials for the envelope's wax seal, in the script the host
 * wrote the names in: "র · সা" for a Bengali couple. Empty when the event has
 * no honorees.
 */
export function sealInitials(honorees: CardHonorees): string {
	return honoreeNames(honorees)
		.map(firstLetter)
		.filter(letter => letter !== "")
		.join(" · ");
}
