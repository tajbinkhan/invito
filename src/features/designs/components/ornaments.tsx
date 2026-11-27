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
