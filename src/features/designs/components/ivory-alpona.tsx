import { Rosette } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 3, "Ivory alpona" (আলপনা): an ivory panel inside a maroon band of
// alpona flowers, with rosettes in the corners and a medallion at the top and
// bottom.

const maroon = "#8a1c2b";
const gold = "#b38a3a";
const ivory = "#fbf5e9";

function Medallion({ y, scale }: { y: number; scale: number }) {
	return (
		<>
			<circle cx="240" cy={y} r={30 * scale} fill={ivory} />
			<Rosette
				cx={240}
				cy={y}
				petals={16}
				radius={11 * scale}
				length={15 * scale}
				width={6 * scale}
				fill={maroon}
			/>
			<Rosette
				cx={240}
				cy={y}
				petals={8}
				radius={6 * scale}
				length={9 * scale}
				width={5 * scale}
				fill={gold}
			/>
			<circle cx="240" cy={y} r={6.5 * scale} fill={maroon} />
			<circle cx="240" cy={y} r={2.6 * scale} fill={ivory} />
		</>
	);
}

function CornerRosette({ x, y }: { x: number; y: number }) {
	return (
		<>
			<circle cx={x} cy={y} r="13" fill={ivory} stroke={maroon} strokeWidth="1" />
			<Rosette cx={x} cy={y} petals={8} radius={2.5} length={7} width={3.4} fill={maroon} />
			<circle cx={x} cy={y} r="2.4" fill={gold} />
		</>
	);
}

const corners = [
	{ x: 31, y: 28 },
	{ x: 449, y: 28 },
	{ x: 31, y: 644 },
	{ x: 449, y: 644 }
];

function IvoryAlponaOrnaments({ idPrefix }: OrnamentsProps) {
	const band = `${idPrefix}-band`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<pattern
					id={band}
					width="22"
					height="22"
					patternUnits="userSpaceOnUse"
					patternTransform="translate(20 17)"
				>
					<rect width="22" height="22" fill={maroon} />
					<g fill={ivory}>
						<circle cx="11" cy="11" r="2" />
						<ellipse cx="11" cy="4.6" rx="1.5" ry="2.8" />
						<ellipse cx="11" cy="17.4" rx="1.5" ry="2.8" />
						<ellipse cx="4.6" cy="11" rx="2.8" ry="1.5" />
						<ellipse cx="17.4" cy="11" rx="2.8" ry="1.5" />
						<circle cx="0" cy="0" r="1.2" />
						<circle cx="22" cy="0" r="1.2" />
						<circle cx="0" cy="22" r="1.2" />
						<circle cx="22" cy="22" r="1.2" />
					</g>
				</pattern>
			</defs>
			<rect width="480" height="672" fill={ivory} />
			<rect x="20" y="17" width="440" height="638" fill={`url(#${band})`} />
			<rect x="42" y="39" width="396" height="594" fill={ivory} />
			<rect x="14" y="11" width="452" height="650" fill="none" stroke={gold} strokeWidth=".9" />
			<rect x="47" y="44" width="386" height="584" fill="none" stroke={gold} strokeWidth=".9" />
			{corners.map(corner => (
				<CornerRosette key={`${corner.x}-${corner.y}`} x={corner.x} y={corner.y} />
			))}
			<Medallion y={40} scale={1} />
			<Medallion y={633} scale={0.55} />
		</svg>
	);
}

export const ivoryAlpona: DesignDefinition = {
	id: "ivory-alpona",
	name: "Ivory alpona",
	className: "ic-design-ivory-alpona",
	suits: ["wedding", "walima"],
	Ornaments: IvoryAlponaOrnaments
};
