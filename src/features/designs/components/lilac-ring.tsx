import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 11, "Lilac ring" (লাইলাক আংটি), for engagements: a soft lilac
// ground, a thin double frame with rounded corners, a solitaire ring between
// two sprigs at the top, sparkles around it and a small sprig at the bottom.

const gold = "#a98345";
const plum = "#6a3d7c";
const petal = "#c9a6d6";

/** A four-pointed sparkle. */
function Sparkle({ x, y, size }: { x: number; y: number; size: number }) {
	const s = size;
	const w = size / 4;
	return (
		<path
			d={`M${x} ${y - s}Q${x + w} ${y - w} ${x + s} ${y}Q${x + w} ${y + w} ${x} ${y + s}Q${x - w} ${y + w} ${x - s} ${y}Q${x - w} ${y - w} ${x} ${y - s}z`}
			fill={gold}
		/>
	);
}

/** A sprig of small lilac petals along a stem from (x, y), growing to the right or left. */
function Sprig({ x, y, direction }: { x: number; y: number; direction: 1 | -1 }) {
	const buds = [12, 26, 40, 54];
	return (
		<g transform={`translate(${x} ${y}) scale(${direction} 1)`}>
			<path d="M0 0C20 -2 44 -8 66 -4" stroke={plum} strokeWidth=".9" fill="none" />
			{buds.map((along, index) => (
				<g key={along}>
					<ellipse
						cx={along}
						cy={-8 - index}
						rx="5"
						ry="2.6"
						fill={petal}
						transform={`rotate(-30 ${along} ${-8 - index})`}
					/>
					<ellipse
						cx={along + 4}
						cy={4 - index}
						rx="5"
						ry="2.6"
						fill={petal}
						opacity=".85"
						transform={`rotate(30 ${along + 4} ${4 - index})`}
					/>
				</g>
			))}
			<circle cx="68" cy="-4" r="2.4" fill={plum} />
		</g>
	);
}

function Ring({ cx, cy }: { cx: number; cy: number }) {
	return (
		<>
			<circle cx={cx} cy={cy} r="15" fill="none" stroke={gold} strokeWidth="3" />
			<circle cx={cx} cy={cy} r="15" fill="none" stroke="#e7d3a6" strokeWidth=".8" />
			<path d={`M${cx - 6} ${cy - 15}l3 -5h6l3 5z`} fill={gold} />
			<path
				d={`M${cx - 11} ${cy - 26}l5 -7h12l5 7-11 11z`}
				fill="#ffffff"
				stroke={plum}
				strokeWidth="1"
				strokeLinejoin="round"
			/>
			<path
				d={`M${cx - 11} ${cy - 26}h22M${cx - 6} ${cy - 33}l1 7 5 11 5-11 1-7`}
				fill="none"
				stroke={plum}
				strokeWidth=".6"
			/>
		</>
	);
}

function LilacRingOrnaments({ idPrefix }: OrnamentsProps) {
	const ground = `${idPrefix}-ground`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<radialGradient id={ground} cx="50%" cy="50%" r="72%">
					<stop offset="0" stopColor="#fbf7fc" />
					<stop offset="1" stopColor="#eadcf0" />
				</radialGradient>
			</defs>
			<rect width="480" height="672" fill={`url(#${ground})`} />
			<rect
				x="16"
				y="16"
				width="448"
				height="640"
				rx="12"
				fill="none"
				stroke={plum}
				strokeWidth="1"
			/>
			<rect
				x="22"
				y="22"
				width="436"
				height="628"
				rx="9"
				fill="none"
				stroke={gold}
				strokeWidth=".6"
			/>
			<Ring cx={240} cy={66} />
			<Sprig x={214} y={70} direction={-1} />
			<Sprig x={266} y={70} direction={1} />
			<Sparkle x={206} y={36} size={5} />
			<Sparkle x={276} y={30} size={6} />
			<Sparkle x={288} y={50} size={3.5} />
			<Sparkle x={194} y={52} size={3.5} />
			<path d="M200 636C220 630 260 630 280 636" stroke={plum} strokeWidth=".8" fill="none" />
			<Sparkle x={240} y={632} size={5} />
			<Sparkle x={196} y={636} size={2.5} />
			<Sparkle x={284} y={636} size={2.5} />
		</svg>
	);
}

export const lilacRing: DesignDefinition = {
	id: "lilac-ring",
	name: "Lilac ring",
	className: "ic-design-lilac-ring",
	suits: ["engagement"],
	Ornaments: LilacRingOrnaments
};
