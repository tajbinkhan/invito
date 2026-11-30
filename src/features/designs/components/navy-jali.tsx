import { Crescent } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 4, "Navy jali" (নীল জালি): navy ground with a circle-lattice jali, a
// scalloped arch, a crescent and star at the top and two hanging lanterns.

const gold = "#d8b46a";
const arch =
	"M50 644V160A28 28 0 0 1 78 132A34 34 0 0 1 120 96A40 40 0 0 1 176 72A64 64 0 0 1 240 50A64 64 0 0 1 304 72A40 40 0 0 1 360 96A34 34 0 0 1 402 132A28 28 0 0 1 430 160V644Z";

function Lantern({ x, drop }: { x: number; drop: number }) {
	return (
		<>
			<path d={`M${x} 19V${drop}`} stroke={gold} strokeWidth=".8" />
			<path d={`M${x} ${drop}l7 6v12l-7 8-7-8v-12z`} fill={gold} opacity=".92" />
			<path
				d={`M${x - 4} ${drop + 9}h8M${x - 4} ${drop + 14}h8`}
				stroke="#0b1631"
				strokeWidth="1"
			/>
			<circle cx={x} cy={drop + 29} r="1.8" fill={gold} />
		</>
	);
}

function NavyJaliOrnaments({ idPrefix }: OrnamentsProps) {
	const ground = `${idPrefix}-ground`;
	const jali = `${idPrefix}-jali`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#16295a" />
					<stop offset="1" stopColor="#0a1430" />
				</linearGradient>
				<pattern id={jali} width="24" height="24" patternUnits="userSpaceOnUse">
					<g fill="none" stroke={gold} strokeWidth=".6" opacity=".26">
						<circle cx="0" cy="0" r="12" />
						<circle cx="24" cy="0" r="12" />
						<circle cx="0" cy="24" r="12" />
						<circle cx="24" cy="24" r="12" />
						<circle cx="12" cy="12" r="12" />
					</g>
				</pattern>
			</defs>
			<rect width="480" height="672" fill={`url(#${ground})`} />
			<rect width="480" height="672" fill={`url(#${jali})`} />
			<rect x="13" y="13" width="454" height="646" fill="none" stroke={gold} strokeWidth="1.8" />
			<rect x="19" y="19" width="442" height="634" fill="none" stroke={gold} strokeWidth=".6" />
			<path d={arch} fill="#0f1d40" stroke={gold} strokeWidth="1.8" />
			<path
				d={arch}
				fill="none"
				stroke={gold}
				strokeWidth=".6"
				transform="translate(240 350) scale(.972 .978) translate(-240 -350)"
			/>
			<Crescent maskId={`${idPrefix}-crescent`} cx={240} cy={30} r={11} fill={gold} />
			<Lantern x={70} drop={62} />
			<Lantern x={410} drop={62} />
		</svg>
	);
}

export const navyJali: DesignDefinition = {
	id: "navy-jali",
	name: "Navy jali",
	className: "ic-design-navy-jali",
	suits: ["wedding", "walima"],
	Ornaments: NavyJaliOrnaments
};
