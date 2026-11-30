import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 9, "Confetti" (কনফেটি), for birthdays: a warm cream ground, a thin
// rounded frame, a string of bunting across the top and confetti scattered
// in the corners and along the bottom.

const navy = "#2b3a67";
const colours = ["#ef6f5e", "#f4b942", "#2a9d8f", "#3d5a99", "#e77ba6"];

const round = (value: number) => Number(value.toFixed(2));

// The bunting string: a quadratic curve from (30, 30) through (240, 76) to (450, 30).
function onString(t: number) {
	const u = 1 - t;
	return {
		x: round(u * u * 30 + 2 * u * t * 240 + t * t * 450),
		y: round(u * u * 30 + 2 * u * t * 76 + t * t * 30)
	};
}

const flagSteps = Array.from({ length: 13 }, (_, index) => round(0.04 + index * 0.0767));

function Bunting() {
	return (
		<>
			<path d="M30 30Q240 76 450 30" stroke={navy} strokeWidth="1" fill="none" />
			{flagSteps.map((t, index) => {
				const { x, y } = onString(t);
				// Each flag hangs square to the string.
				const slope = round((Math.atan2(92 * (1 - 2 * t), 420) * 180) / Math.PI);
				return (
					<path
						key={t}
						d={`M${x - 11} ${y}h22l-11 26z`}
						fill={colours[index % colours.length]}
						transform={`rotate(${slope} ${x} ${y})`}
					/>
				);
			})}
			<circle cx="30" cy="30" r="3" fill={navy} />
			<circle cx="450" cy="30" r="3" fill={navy} />
		</>
	);
}

type Piece = { x: number; y: number; turn: number; shape: "dot" | "bar" | "curl" };

// Hand-placed so the confetti stays clear of the text.
const pieces: Piece[] = [
	{ x: 34, y: 92, turn: 20, shape: "bar" },
	{ x: 46, y: 120, turn: 0, shape: "dot" },
	{ x: 30, y: 150, turn: -30, shape: "curl" },
	{ x: 50, y: 176, turn: 60, shape: "bar" },
	{ x: 446, y: 96, turn: -25, shape: "bar" },
	{ x: 434, y: 126, turn: 0, shape: "dot" },
	{ x: 450, y: 156, turn: 30, shape: "curl" },
	{ x: 430, y: 182, turn: -60, shape: "bar" },
	{ x: 36, y: 520, turn: 40, shape: "dot" },
	{ x: 44, y: 560, turn: -20, shape: "bar" },
	{ x: 444, y: 526, turn: 0, shape: "dot" },
	{ x: 438, y: 566, turn: 25, shape: "curl" },
	{ x: 40, y: 622, turn: 15, shape: "curl" },
	{ x: 80, y: 640, turn: -40, shape: "bar" },
	{ x: 120, y: 626, turn: 0, shape: "dot" },
	{ x: 160, y: 644, turn: 30, shape: "bar" },
	{ x: 200, y: 630, turn: -15, shape: "curl" },
	{ x: 240, y: 646, turn: 0, shape: "dot" },
	{ x: 280, y: 630, turn: 50, shape: "bar" },
	{ x: 320, y: 644, turn: -30, shape: "curl" },
	{ x: 360, y: 626, turn: 0, shape: "dot" },
	{ x: 400, y: 640, turn: 35, shape: "bar" },
	{ x: 440, y: 624, turn: -10, shape: "curl" }
];

function ConfettiPiece({ x, y, turn, shape, fill }: Piece & { fill: string }) {
	if (shape === "dot") return <circle cx={x} cy={y} r="3.2" fill={fill} />;
	if (shape === "bar") {
		return (
			<rect
				x={x - 6}
				y={y - 2}
				width="12"
				height="4"
				rx="1"
				fill={fill}
				transform={`rotate(${turn} ${x} ${y})`}
			/>
		);
	}
	return (
		<path
			d={`M${x - 7} ${y}q3.5-6 7 0t7 0`}
			stroke={fill}
			strokeWidth="2"
			strokeLinecap="round"
			fill="none"
			transform={`rotate(${turn} ${x} ${y})`}
		/>
	);
}

function ConfettiOrnaments({ idPrefix }: OrnamentsProps) {
	const dots = `${idPrefix}-dots`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<pattern id={dots} width="24" height="24" patternUnits="userSpaceOnUse">
					<circle cx="12" cy="12" r="1" fill={navy} opacity=".07" />
				</pattern>
			</defs>
			<rect width="480" height="672" fill="#fffaf2" />
			<rect width="480" height="672" fill={`url(#${dots})`} />
			<rect
				x="14"
				y="14"
				width="452"
				height="644"
				rx="16"
				fill="none"
				stroke={navy}
				strokeWidth="1.2"
			/>
			<Bunting />
			{pieces.map((piece, index) => (
				<ConfettiPiece
					key={`${piece.x}-${piece.y}`}
					{...piece}
					fill={colours[index % colours.length]}
				/>
			))}
		</svg>
	);
}

export const confetti: DesignDefinition = {
	id: "confetti",
	name: "Confetti",
	className: "ic-design-confetti",
	suits: ["birthday"],
	Ornaments: ConfettiOrnaments
};
