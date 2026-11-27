import type { SVGProps } from "react";

// Drawing helpers shared by the designs' ornaments. All coordinates are in
// the 480x672 card space.

type RosetteProps = Omit<SVGProps<SVGGElement>, "fill"> & {
	cx: number;
	cy: number;
	petals: number;
	/** Distance from the centre to the inner tip of each petal. */
	radius: number;
	length: number;
	width: number;
	fill: string;
};

/** Petals (ellipses) evenly turned around a centre. */
export function Rosette({ cx, cy, petals, radius, length, width, fill, ...props }: RosetteProps) {
	return (
		<g transform={`translate(${cx} ${cy})`} fill={fill} {...props}>
			{Array.from({ length: petals }, (_, index) => (
				<ellipse
					key={index}
					cx="0"
					cy={-(radius + length / 2)}
					rx={width / 2}
					ry={length / 2}
					transform={`rotate(${(360 / petals) * index})`}
				/>
			))}
		</g>
	);
}

const round = (value: number) => Number(value.toFixed(2));

type PixelsProps = {
	/** Rows of "#" (a filled square) and "." (empty). */
	rows: readonly string[];
	/** Side of one square. */
	size: number;
	fill: string;
	x?: number;
	y?: number;
};

/** Pixel art: one square per "#", like the woven motifs of a jamdani border. */
export function Pixels({ rows, size, fill, x = 0, y = 0 }: PixelsProps) {
	// A hair wider than the grid, so neighbouring squares leave no seam.
	const side = round(size + 0.06);
	return (
		<g fill={fill}>
			{rows.flatMap((row, rowIndex) =>
				Array.from(row).map((cell, column) =>
					cell === "#" ? (
						<rect
							key={`${rowIndex}-${column}`}
							x={round(x + column * size)}
							y={round(y + rowIndex * size)}
							width={side}
							height={side}
						/>
					) : null
				)
			)}
		</g>
	);
}

type CrescentProps = { maskId: string; cx: number; cy: number; r: number; fill: string };

/** A crescent moon with a star, cut out of a circle with a mask. */
export function Crescent({ maskId, cx, cy, r, fill }: CrescentProps) {
	const star = [
		`M${cx + r * 0.62} ${cy - r * 0.5}`,
		`l${r * 0.14} ${r * 0.3} ${r * 0.32} ${r * 0.02}`,
		`-${r * 0.25} ${r * 0.2} ${r * 0.09} ${r * 0.32}`,
		`-${r * 0.3}-${r * 0.18}-${r * 0.3} ${r * 0.18} ${r * 0.09}-${r * 0.32}`,
		`-${r * 0.25}-${r * 0.2} ${r * 0.32}-${r * 0.02}z`
	].join("");
	return (
		<>
			<mask id={maskId}>
				<rect x={cx - r - 2} y={cy - r - 2} width={2 * r + 4} height={2 * r + 4} fill="#fff" />
				<circle cx={cx + r * 0.42} cy={cy - r * 0.28} r={r * 0.82} fill="#000" />
			</mask>
			<circle cx={cx} cy={cy} r={r} fill={fill} mask={`url(#${maskId})`} />
			<path d={star} fill={fill} />
		</>
	);
}

/** The line, dots and diamond between the Bismillah block and the title. */
export function Divider() {
	return (
		<svg className="ic-divider" viewBox="0 0 200 16" aria-hidden="true">
			<path d="M6 8H80M120 8H194" stroke="currentColor" strokeWidth=".9" />
			<path d="M100 1.5l6.5 6.5-6.5 6.5-6.5-6.5z" fill="currentColor" />
			<circle cx="86" cy="8" r="2" fill="currentColor" />
			<circle cx="114" cy="8" r="2" fill="currentColor" />
			<circle cx="4" cy="8" r="1.4" fill="currentColor" />
			<circle cx="196" cy="8" r="1.4" fill="currentColor" />
		</svg>
	);
}
