import { Rosette } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 8, "Marigold" (গাঁদা ফুল), for the holud: a turmeric-yellow ground,
// an orange double frame, three garland swags of marigolds across the top,
// a strand hanging down each side and a row of mango leaves along the bottom.

const frame = "#c8571b";
const petal = "#f2911f";
const petalDeep = "#e2621a";
const heart = "#a8400f";
const leaf = "#5f8a3a";

const round = (value: number) => Number(value.toFixed(2));

function Marigold({ x, y, r }: { x: number; y: number; r: number }) {
	return (
		<>
			<Rosette
				cx={x}
				cy={y}
				petals={10}
				radius={r * 0.2}
				length={r * 0.8}
				width={r * 0.5}
				fill={petal}
			/>
			<Rosette
				cx={x}
				cy={y}
				petals={8}
				radius={r * 0.1}
				length={r * 0.55}
				width={r * 0.42}
				fill={petalDeep}
			/>
			<circle cx={x} cy={y} r={r * 0.24} fill={heart} />
		</>
	);
}

/** A point on the quadratic curve from (x0, y0) through control (cx, cy) to (x1, y1). */
function onCurve(
	x0: number,
	y0: number,
	cx: number,
	cy: number,
	x1: number,
	y1: number,
	t: number
) {
	const u = 1 - t;
	return {
		x: round(u * u * x0 + 2 * u * t * cx + t * t * x1),
		y: round(u * u * y0 + 2 * u * t * cy + t * t * y1)
	};
}

const hangY = 24;
const sagY = 74;
const hangPoints = [24, 168, 312, 456];
const flowerSteps = [0.12, 0.26, 0.4, 0.54, 0.68, 0.82];

function Swags() {
	return (
		<>
			{hangPoints.slice(0, -1).map((x0, index) => {
				const x1 = hangPoints[index + 1];
				const cx = (x0 + x1) / 2;
				return (
					<g key={x0}>
						<path
							d={`M${x0} ${hangY}Q${cx} ${sagY} ${x1} ${hangY}`}
							stroke={leaf}
							strokeWidth="1.2"
							fill="none"
						/>
						{flowerSteps.map(t => {
							const point = onCurve(x0, hangY, cx, sagY, x1, hangY, t);
							return <Marigold key={t} x={point.x} y={point.y} r={8} />;
						})}
					</g>
				);
			})}
			{hangPoints.map(x => (
				<Marigold key={x} x={x} y={hangY} r={10} />
			))}
		</>
	);
}

function Strand({ x }: { x: number }) {
	const drops = [44, 60, 76, 92, 108, 124];
	return (
		<>
			<path d={`M${x} ${hangY}V${drops[drops.length - 1]}`} stroke={leaf} strokeWidth="1" />
			{drops.map(y => (
				<Marigold key={y} x={x} y={y} r={7} />
			))}
			<path d={`M${x} 132l-4 12h8z`} fill={heart} />
		</>
	);
}

// Mango leaves along the bottom, hanging from a cord like a toran.
const leafXs = Array.from({ length: 17 }, (_, index) => 48 + index * 24);

function MangoLeaves() {
	return (
		<>
			<path d="M36 628H444" stroke={leaf} strokeWidth="1" />
			{leafXs.map((x, index) => (
				<g key={x}>
					<path
						d={`M${x} 628c-7 6-7 16 0 24c7-8 7-18 0-24z`}
						fill={leaf}
						opacity={index % 2 ? 0.8 : 1}
					/>
					<path d={`M${x} 630V648`} stroke="#3f6526" strokeWidth=".6" />
				</g>
			))}
		</>
	);
}

function MarigoldOrnaments({ idPrefix }: OrnamentsProps) {
	const ground = `${idPrefix}-ground`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<radialGradient id={ground} cx="50%" cy="50%" r="72%">
					<stop offset="0" stopColor="#fff4cf" />
					<stop offset="1" stopColor="#f7d673" />
				</radialGradient>
			</defs>
			<rect width="480" height="672" fill={`url(#${ground})`} />
			<rect x="12" y="12" width="456" height="648" fill="none" stroke={frame} strokeWidth="2" />
			<rect x="18" y="18" width="444" height="636" fill="none" stroke={frame} strokeWidth=".6" />
			<Swags />
			<Strand x={36} />
			<Strand x={444} />
			<MangoLeaves />
		</svg>
	);
}

export const marigold: DesignDefinition = {
	id: "marigold",
	name: "Marigold",
	className: "ic-design-marigold",
	suits: ["holud"],
	Ornaments: MarigoldOrnaments
};
