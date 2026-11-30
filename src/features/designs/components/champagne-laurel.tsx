import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 10, "Champagne laurel" (শ্যাম্পেন লরেল), for anniversaries: a
// graphite ground, a champagne double frame, a laurel wreath around two
// linked rings at the top and a laurel sprig at the bottom.

const champagne = "#d9c08f";

const round = (value: number) => Number(value.toFixed(2));

/** A laurel leaf growing from its base at (x, y), turned by angle (degrees). */
function Leaf({ x, y, angle, length }: { x: number; y: number; angle: number; length: number }) {
	const width = length / 3.4;
	return (
		<path
			d={`M0 0Q${length / 2} ${-width} ${length} 0Q${length / 2} ${width} 0 0z`}
			fill={champagne}
			transform={`translate(${x} ${y}) rotate(${angle})`}
		/>
	);
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * One side of the wreath: a stem along the circle (cx, cy, r) from angle
 * `from` to `to` (degrees, 0 to the right, 90 down), with leaves growing
 * forward from it, alternating out and in.
 */
function WreathSide({
	cx,
	cy,
	r,
	from,
	to
}: {
	cx: number;
	cy: number;
	r: number;
	from: number;
	to: number;
}) {
	const count = 8;
	const forward = to > from ? 90 : -90;
	const point = (angle: number) => ({
		x: round(cx + r * Math.cos(toRadians(angle))),
		y: round(cy + r * Math.sin(toRadians(angle)))
	});
	const leaves = Array.from({ length: count }, (_, index) => {
		const angle = from + ((to - from) * index) / count;
		const side = index % 2 ? 1 : -1;
		return {
			...point(angle),
			angle: round(angle + forward + side * 38 * Math.sign(forward)),
			length: round(14 - index * 0.6)
		};
	});
	const start = point(from);
	const end = point(to);
	return (
		<>
			<path
				d={`M${start.x} ${start.y}A${r} ${r} 0 0 ${to > from ? 1 : 0} ${end.x} ${end.y}`}
				stroke={champagne}
				strokeWidth=".9"
				fill="none"
			/>
			{leaves.map(leaf => (
				<Leaf key={`${leaf.x}-${leaf.y}`} {...leaf} />
			))}
			<Leaf {...end} angle={round(to + forward)} length={9} />
		</>
	);
}

function Wreath({ cx, cy }: { cx: number; cy: number }) {
	return (
		<>
			<WreathSide cx={cx} cy={cy} r={30} from={105} to={245} />
			<WreathSide cx={cx} cy={cy} r={30} from={75} to={-65} />
			<circle cx={cx - 7} cy={cy} r="9" fill="none" stroke={champagne} strokeWidth="1.6" />
			<circle cx={cx + 7} cy={cy} r="9" fill="none" stroke={champagne} strokeWidth="1.6" />
		</>
	);
}

function Sprig({ y }: { y: number }) {
	const steps = [0, 1, 2, 3, 4];
	return (
		<>
			<path d={`M170 ${y}H310`} stroke={champagne} strokeWidth=".8" />
			{steps.map(step => (
				<g key={step}>
					<Leaf x={236 - step * 14} y={y} angle={-150} length={13 - step} />
					<Leaf x={236 - step * 14} y={y} angle={150} length={13 - step} />
					<Leaf x={244 + step * 14} y={y} angle={-30} length={13 - step} />
					<Leaf x={244 + step * 14} y={y} angle={30} length={13 - step} />
				</g>
			))}
			<circle cx="240" cy={y} r="3" fill={champagne} />
		</>
	);
}

const corners = [
	[30, 30],
	[450, 30],
	[30, 642],
	[450, 642]
];

function ChampagneLaurelOrnaments({ idPrefix }: OrnamentsProps) {
	const ground = `${idPrefix}-ground`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<radialGradient id={ground} cx="50%" cy="50%" r="72%">
					<stop offset="0" stopColor="#3b3742" />
					<stop offset="1" stopColor="#1e1b23" />
				</radialGradient>
			</defs>
			<rect width="480" height="672" fill={`url(#${ground})`} />
			<rect
				x="14"
				y="14"
				width="452"
				height="644"
				fill="none"
				stroke={champagne}
				strokeWidth="1.4"
			/>
			<rect
				x="20"
				y="20"
				width="440"
				height="632"
				fill="none"
				stroke={champagne}
				strokeWidth=".5"
			/>
			{corners.map(([x, y]) => (
				<path key={`${x}-${y}`} d={`M${x} ${y - 5}l5 5-5 5-5-5z`} fill={champagne} />
			))}
			<Wreath cx={240} cy={62} />
			<Sprig y={634} />
		</svg>
	);
}

export const champagneLaurel: DesignDefinition = {
	id: "champagne-laurel",
	name: "Champagne laurel",
	className: "ic-design-champagne-laurel",
	suits: ["anniversary"],
	Ornaments: ChampagneLaurelOrnaments
};
