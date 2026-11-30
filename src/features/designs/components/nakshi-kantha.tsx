import { Rosette } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 6, "Nakshi kantha" (নকশিকাঁথা): everything is drawn with dashed
// lines so it looks hand stitched: red, blue and yellow frames, green zigzags
// on all four sides, flowers in the corners and rosettes at the top and
// bottom.

const red = "#b3262e";
const blue = "#2c3e7a";
const yellow = "#c98d16";
const green = "#3d7a46";
const cloth = "#f3ead6";

type Stitch = {
	stroke: string;
	strokeWidth: number;
	strokeDasharray: string;
	strokeLinecap: "round";
};

/** Stroke attributes for a run of stitches. */
function stitch(color: string, width = 1.3, dashes = "4 2.6"): Stitch {
	return { stroke: color, strokeWidth: width, strokeDasharray: dashes, strokeLinecap: "round" };
}

// Zigzag points along a straight line, about one turn every 7 px.
function zigzagPoints(x1: number, y1: number, x2: number, y2: number, amplitude: number): string {
	const horizontal = y1 === y2;
	const length = horizontal ? x2 - x1 : y2 - y1;
	const turns = Math.round(length / 7);
	return Array.from({ length: turns + 1 }, (_, index) => {
		const along = (horizontal ? x1 : y1) + (length * index) / turns;
		const offset = index % 2 ? amplitude : -amplitude;
		return horizontal
			? `${along.toFixed(1)},${(y1 + offset).toFixed(1)}`
			: `${(x1 + offset).toFixed(1)},${along.toFixed(1)}`;
	}).join(" ");
}

const zigzags = [
	zigzagPoints(32, 29, 448, 29, 3.5),
	zigzagPoints(32, 643, 448, 643, 3.5),
	zigzagPoints(29, 40, 29, 632, 3.5),
	zigzagPoints(451, 40, 451, 632, 3.5)
];

function CornerFlower({ x, y, scale }: { x: number; y: number; scale: number }) {
	return (
		<>
			<circle cx={x} cy={y} r={21 * scale} fill={cloth} />
			<Rosette
				cx={x}
				cy={y}
				petals={8}
				radius={5 * scale}
				length={13 * scale}
				width={7 * scale}
				fill="none"
				{...stitch(red, 1.2, "3 2")}
			/>
			<circle cx={x} cy={y} r={4.5 * scale} fill="none" {...stitch(blue, 1.2, "2 1.6")} />
			<circle cx={x} cy={y} r={1.8 * scale} fill={yellow} />
		</>
	);
}

const corners = [
	{ x: 36, y: 36 },
	{ x: 444, y: 36 },
	{ x: 36, y: 636 },
	{ x: 444, y: 636 }
];

function NakshiKanthaOrnaments({ idPrefix }: OrnamentsProps) {
	const weave = `${idPrefix}-weave`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<pattern id={weave} width="6" height="6" patternUnits="userSpaceOnUse">
					<path d="M0 3h3" stroke="#8a7a55" strokeWidth=".4" opacity=".18" />
				</pattern>
			</defs>
			<rect width="480" height="672" fill={cloth} />
			<rect width="480" height="672" fill={`url(#${weave})`} />
			<rect x="13" y="13" width="454" height="646" fill="none" {...stitch(red, 1.6, "5 3")} />
			<rect x="19" y="19" width="442" height="634" fill="none" {...stitch(blue, 1.1, "2.5 2.5")} />
			{zigzags.map(points => (
				<polyline key={points} points={points} fill="none" {...stitch(green, 1.1, "3 2")} />
			))}
			<rect x="40" y="40" width="400" height="592" fill="none" {...stitch(yellow, 1.2, "4 2.6")} />
			{corners.map(corner => (
				<CornerFlower key={`${corner.x}-${corner.y}`} x={corner.x} y={corner.y} scale={0.9} />
			))}
			<circle cx="240" cy="38" r="31" fill={cloth} />
			<circle cx="240" cy="38" r="28" fill="none" {...stitch(blue, 1.1, "2.5 2")} />
			<Rosette
				cx={240}
				cy={38}
				petals={12}
				radius={7}
				length={15}
				width={7.5}
				fill="none"
				{...stitch(red, 1.2, "3 2")}
			/>
			<Rosette cx={240} cy={38} petals={6} radius={2.5} length={5} width={3.5} fill={yellow} />
			<circle cx="240" cy="38" r="2.5" fill={blue} />
			<circle cx="240" cy="636" r="17" fill={cloth} />
			<Rosette
				cx={240}
				cy={636}
				petals={6}
				radius={3}
				length={10}
				width={6}
				fill="none"
				{...stitch(green, 1.2, "3 2")}
			/>
			<circle cx="240" cy="636" r="2.4" fill={red} />
		</svg>
	);
}

export const nakshiKantha: DesignDefinition = {
	id: "nakshi-kantha",
	name: "Nakshi kantha",
	className: "ic-design-nakshi-kantha",
	suits: ["wedding", "walima", "holud"],
	Ornaments: NakshiKanthaOrnaments
};
