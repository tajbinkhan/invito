import type { CardContent } from "@/features/card-content/types/card-content";

// The words on an invitation's link preview picture, and how they fit. The
// picture shows the event's names, never the guest's (ADR 0007).

/** A name is set large, "and" small in the design's gold, a note small. */
export type PreviewRole = "name" | "and" | "note";

export type PreviewLine = { role: PreviewRole; text: string };

/**
 * The lines to draw, top to bottom: the honorees' names with the card's "and"
 * between two names, then a milestone if there is one. An event with no names
 * shows its title instead. Empty when there is nothing to show.
 */
export function previewLines(card: CardContent): PreviewLine[] {
	const { honorees } = card;
	const and = card.labels.and.trim();
	const name = (text: string): PreviewLine[] =>
		text.trim() ? [{ role: "name", text: text.trim() }] : [];
	const note = (text: string): PreviewLine[] =>
		text.trim() ? [{ role: "note", text: text.trim() }] : [];
	const pair = (first: string, second: string): PreviewLine[] => {
		const names = [...name(first), ...name(second)];
		if (names.length < 2 || !and) return names;
		return [names[0], { role: "and", text: and }, names[1]];
	};

	let lines: PreviewLine[] = [];
	switch (honorees.kind) {
		case "couple":
			lines = pair(honorees.first.name, honorees.second.name);
			break;
		case "pair":
			lines = pair(honorees.first, honorees.second);
			if (lines.length > 0) lines.push(...note(honorees.milestone));
			break;
		case "person":
			lines = name(honorees.name);
			if (lines.length > 0) lines.push(...note(honorees.milestone));
			break;
		case "none":
			break;
	}
	return lines.length > 0 ? lines : name(card.title);
}

export type FitLimits = {
	/** Widest a line may be, in pixels. */
	maxWidth: number;
	/** Largest and smallest font size to try, in pixels. */
	maxSize: number;
	minSize: number;
	/** Most lines the text may wrap to. */
	maxLines: number;
	/**
	 * Below this size the text wraps rather than shrinking further on one
	 * line. Defaults to minSize: shrink all the way before wrapping.
	 */
	wrapBelow?: number;
};

export type FittedText = { size: number; lines: string[] };

/** Width of `text` at font size `size`, in pixels. */
export type MeasureText = (text: string, size: number) => number;

const sizeStep = 2;

// Greedy word wrap at one size. null when a single word is too wide.
function wrap(text: string, size: number, maxWidth: number, measure: MeasureText): string[] | null {
	const lines: string[] = [];
	let current = "";
	for (const word of text.split(/\s+/).filter(Boolean)) {
		const candidate = current ? `${current} ${word}` : word;
		if (measure(candidate, size) <= maxWidth) {
			current = candidate;
			continue;
		}
		if (!current || measure(word, size) > maxWidth) return null;
		lines.push(current);
		current = word;
	}
	if (current) lines.push(current);
	return lines.length === 2 ? balance(lines, size, measure) : lines;
}

// Two lines split where the longer one is shortest, so a name does not end
// with one word alone on the second line. Greedy wrap already proved a split
// fits, so the best split fits too.
function balance(lines: string[], size: number, measure: MeasureText): string[] {
	const words = lines.join(" ").split(" ");
	let best = lines;
	let bestWidth = Math.max(...lines.map(line => measure(line, size)));
	for (let split = 1; split < words.length; split++) {
		const candidate = [words.slice(0, split).join(" "), words.slice(split).join(" ")];
		const width = Math.max(...candidate.map(line => measure(line, size)));
		if (width < bestWidth) {
			best = candidate;
			bestWidth = width;
		}
	}
	return best;
}

/**
 * The largest size, from maxSize down to wrapBelow, at which the text fits on
 * one line. Failing that, the largest size from wrapBelow down to minSize at
 * which it wraps to maxLines or fewer, so wrapped text is never larger than
 * wrapBelow. Failing that, the largest size below wrapBelow at which it fits
 * on one line, and last of all minSize on one line, which may run past
 * maxWidth.
 */
export function fitText(text: string, measure: MeasureText, limits: FitLimits): FittedText {
	const { maxWidth, maxSize, minSize, maxLines, wrapBelow = minSize } = limits;
	const words = text.trim();
	for (let size = maxSize; size >= wrapBelow; size -= sizeStep) {
		if (measure(words, size) <= maxWidth) return { size, lines: [words] };
	}
	for (let size = wrapBelow; size >= minSize; size -= sizeStep) {
		const lines = wrap(words, size, maxWidth, measure);
		if (lines && lines.length <= maxLines) return { size, lines };
	}
	for (let size = wrapBelow - sizeStep; size >= minSize; size -= sizeStep) {
		if (measure(words, size) <= maxWidth) return { size, lines: [words] };
	}
	return { size: minSize, lines: [words] };
}
