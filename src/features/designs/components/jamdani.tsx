import { Pixels } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 5, "Jamdani" (জামদানি): plain cotton ground with teal frame lines and
// woven bands of diamond motifs and teeth at the top and bottom, and small
// motifs down both sides. Each motif is drawn once and reused with <use>.

const teal = "#1d5c63";
const gold = "#b48a3c";
const cotton = "#f6f1e6";

const diamond = [
	"....#....",
	"...#.#...",
	"..#.#.#..",
	".#.###.#.",
	"#.##.##.#",
	".#.###.#.",
	"..#.#.#..",
	"...#.#...",
	"....#...."
];
const flower = ["..#..", ".###.", "##.##", ".###.", "..#.."];
const teeth = ["#######", ".#####.", "..###..", "...#..."];

const pixel = 1.6;
const round = (value: number) => Number(value.toFixed(2));

// Eleven diamonds with a small flower between each pair.
const motifSteps = Array.from({ length: 11 }, (_, index) => round(40.8 + index * 38.4));
// Teeth fill the band from x 22.4 to 458.
const teethSteps = Array.from({ length: 34 }, (_, index) => round(22.4 + index * 12.8));
// Side motifs from y 60 to 604.
const sideSteps = Array.from({ length: 35 }, (_, index) => 60 + index * 16);

type Ids = { diamond: string; flower: string; teethDown: string; teethUp: string; side: string };

function MotifRow({ y, ids }: { y: number; ids: Ids }) {
	return (
		<>
			{motifSteps.map((x, index) => (
				<g key={x}>
					<use href={`#${ids.diamond}`} x={x} y={y} />
					{index < motifSteps.length - 1 ? (
						<use href={`#${ids.flower}`} x={round(x + 22.4)} y={round(y + 3.2)} />
					) : null}
				</g>
			))}
		</>
	);
}

function TeethRow({ y, id }: { y: number; id: string }) {
	return (
		<>
			{teethSteps.map(x => (
				<use key={x} href={`#${id}`} x={x} y={y} />
			))}
		</>
	);
}

function Band({ top, flip, ids }: { top: number; flip: boolean; ids: Ids }) {
	return (
		<>
			<rect x="20" y={top} width="440" height="1.4" fill={teal} />
			{flip ? (
				<>
					<MotifRow y={top + 4} ids={ids} />
					<TeethRow y={top + 22} id={ids.teethUp} />
				</>
			) : (
				<>
					<TeethRow y={top + 4} id={ids.teethDown} />
					<MotifRow y={top + 13} ids={ids} />
				</>
			)}
			<rect x="20" y={top + 31} width="440" height="1.4" fill={teal} />
		</>
	);
}

function JamdaniOrnaments({ idPrefix }: OrnamentsProps) {
	const ids: Ids = {
		diamond: `${idPrefix}-diamond`,
		flower: `${idPrefix}-flower`,
		teethDown: `${idPrefix}-teeth-down`,
		teethUp: `${idPrefix}-teeth-up`,
		side: `${idPrefix}-side`
	};
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<g id={ids.diamond}>
					<Pixels rows={diamond} size={pixel} fill={teal} />
				</g>
				<g id={ids.flower}>
					<Pixels rows={flower} size={pixel} fill={gold} />
				</g>
				<g id={ids.teethDown}>
					<Pixels rows={teeth} size={pixel} fill={gold} />
				</g>
				<g id={ids.teethUp}>
					<Pixels rows={[...teeth].reverse()} size={pixel} fill={gold} />
				</g>
				<g id={ids.side}>
					<Pixels rows={flower} size={1.2} fill={gold} />
				</g>
			</defs>
			<rect width="480" height="672" fill={cotton} />
			<rect x="12" y="12" width="456" height="648" fill="none" stroke={teal} strokeWidth="1.4" />
			<path d="M20 18V654M35 52V620M460 18V654M445 52V620" stroke={teal} strokeWidth=".8" />
			<Band top={18} flip={false} ids={ids} />
			<Band top={622} flip ids={ids} />
			{sideSteps.map(y => (
				<g key={y}>
					<use href={`#${ids.side}`} x={23} y={y} />
					<use href={`#${ids.side}`} x={451} y={y} />
				</g>
			))}
		</svg>
	);
}

export const jamdani: DesignDefinition = {
	id: "jamdani",
	name: "Jamdani",
	className: "ic-design-jamdani",
	suits: ["wedding", "walima"],
	Ornaments: JamdaniOrnaments
};
