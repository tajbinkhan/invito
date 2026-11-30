import { Rosette } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 7, "Blush florals" (গোলাপি ফুল): a soft blush ground, a thin double
// gold frame, a cluster of flowers and leaves in the top left corner and the
// same cluster turned round in the bottom right.

const gold = "#b08a4a";
const sage = "#9fb59a";
const stem = "#8fa58a";
const petal = "#efc3bd";
const petalDeep = "#de9599";

function Leaf({ x, y, angle, length }: { x: number; y: number; angle: number; length: number }) {
	return (
		<ellipse
			cx={x}
			cy={y}
			rx={length / 2}
			ry={length / 5}
			transform={`rotate(${angle} ${x} ${y})`}
			fill={sage}
			opacity=".9"
		/>
	);
}

function Flower({ x, y, r }: { x: number; y: number; r: number }) {
	// Each flower is turned a little differently, by its position.
	const turn = (x * 7) % 60;
	return (
		<>
			<g transform={`rotate(${turn} ${x} ${y})`}>
				<Rosette
					cx={x}
					cy={y}
					petals={6}
					radius={r * 0.18}
					length={r * 0.78}
					width={r * 0.66}
					fill={petal}
					opacity=".95"
				/>
			</g>
			<g transform={`rotate(${turn + 30} ${x} ${y})`}>
				<Rosette
					cx={x}
					cy={y}
					petals={5}
					radius={r * 0.08}
					length={r * 0.5}
					width={r * 0.42}
					fill={petalDeep}
				/>
			</g>
			<circle cx={x} cy={y} r={r * 0.2} fill="#c9a45c" />
		</>
	);
}

const leaves = [
	{ x: 52, y: 35, angle: -18, length: 22 },
	{ x: 96, y: 19, angle: -24, length: 20 },
	{ x: 120, y: 9, angle: -28, length: 13 },
	{ x: 33, y: 58, angle: 98, length: 22 },
	{ x: 24, y: 100, angle: 108, length: 20 },
	{ x: 60, y: 50, angle: -60, length: 14 }
];

const flowers = [
	{ x: 30, y: 32, r: 22 },
	{ x: 76, y: 22, r: 14 },
	{ x: 18, y: 82, r: 13 }
];

function Cluster() {
	return (
		<>
			<path d="M0 40C40 40 80 26 128 6" stroke={stem} strokeWidth="1.3" fill="none" />
			<path d="M30 0C34 40 24 80 4 128" stroke={stem} strokeWidth="1.3" fill="none" />
			<path d="M6 100C40 96 62 70 70 40" stroke={gold} strokeWidth=".8" fill="none" />
			{leaves.map(leaf => (
				<Leaf key={`${leaf.x}-${leaf.y}`} {...leaf} />
			))}
			{flowers.map(flower => (
				<Flower key={`${flower.x}-${flower.y}`} {...flower} />
			))}
			<circle cx="110" cy="11" r="4.5" fill={petal} />
			<circle cx="9" cy="114" r="4.5" fill={petal} />
			<circle cx="62" cy="62" r="1.6" fill={gold} />
			<circle cx="48" cy="76" r="1.3" fill={gold} />
			<circle cx="92" cy="40" r="1.3" fill={gold} />
		</>
	);
}

function BlushFloralsOrnaments({ idPrefix }: OrnamentsProps) {
	const ground = `${idPrefix}-ground`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<linearGradient id={ground} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#f9e9e3" />
					<stop offset=".5" stopColor="#fdf7f3" />
					<stop offset="1" stopColor="#f9e9e3" />
				</linearGradient>
			</defs>
			<rect width="480" height="672" fill={`url(#${ground})`} />
			<rect x="18" y="18" width="444" height="636" fill="none" stroke={gold} strokeWidth="1" />
			<rect x="23" y="23" width="434" height="626" fill="none" stroke={gold} strokeWidth=".5" />
			<g transform="translate(8 8)">
				<Cluster />
			</g>
			<g transform="translate(472 664) rotate(180)">
				<Cluster />
			</g>
			<path d="M200 36h80" stroke={gold} strokeWidth=".8" />
			<path d="M240 31l5 5-5 5-5-5z" fill={gold} />
		</svg>
	);
}

export const blushFlorals: DesignDefinition = {
	id: "blush-florals",
	name: "Blush florals",
	className: "ic-design-blush-florals",
	suits: ["wedding", "engagement"],
	Ornaments: BlushFloralsOrnaments
};
