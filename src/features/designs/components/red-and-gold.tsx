import { Rosette } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 1, "Red and gold" (লাল-সোনালি): deep red ground with a dot pattern,
// a double gold frame, scrolled corners and a medallion at the top and bottom.

const gold = "#e6c372";

function Corner() {
	return (
		<>
			<g fill="none" stroke={gold} strokeWidth="1.1" strokeLinecap="round">
				<path d="M14 14C40 14 56 26 54 44C52 58 36 58 36 47C36 39 47 39 47 46" />
				<path d="M14 14C14 40 26 56 44 54C58 52 58 36 47 36C39 36 39 47 46 47" />
				<path d="M54 44C64 30 78 24 104 24" />
				<path d="M44 54C30 64 24 78 24 104" />
				<path d="M30 19C52 17 72 9 100 11" strokeWidth=".7" />
				<path d="M19 30C17 52 9 72 11 100" strokeWidth=".7" />
			</g>
			<g fill={gold}>
				<path d="M76 24q8-10 18-7q-6 9-18 7z" />
				<path d="M24 76q-10 8-7 18q9-6 7-18z" />
				<Rosette cx={14} cy={14} petals={8} radius={4} length={7} width={3.4} fill={gold} />
				<circle cx="14" cy="14" r="3.6" />
				<circle cx="104" cy="24" r="2" />
				<circle cx="24" cy="104" r="2" />
			</g>
		</>
	);
}

function Medallion({ y }: { y: number }) {
	return (
		<>
			<circle cx="240" cy={y} r="17" fill="#5b0a14" stroke={gold} strokeWidth="1.2" />
			<Rosette cx={240} cy={y} petals={10} radius={3} length={8} width={3.6} fill={gold} />
			<circle cx="240" cy={y} r="3" fill={gold} />
		</>
	);
}

const cornerTransforms = [
	"translate(21 21)",
	"translate(459 21) scale(-1 1)",
	"translate(21 651) scale(1 -1)",
	"translate(459 651) scale(-1 -1)"
];

function RedAndGoldOrnaments({ idPrefix }: OrnamentsProps) {
	const ground = `${idPrefix}-ground`;
	const dots = `${idPrefix}-dots`;
	const corner = `${idPrefix}-corner`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<radialGradient id={ground} cx="50%" cy="42%" r="75%">
					<stop offset="0" stopColor="#931826" />
					<stop offset="1" stopColor="#4a0710" />
				</radialGradient>
				<pattern id={dots} width="26" height="26" patternUnits="userSpaceOnUse">
					<g fill={gold} opacity=".13">
						<circle cx="13" cy="13" r="1.3" />
						<circle cx="0" cy="0" r=".8" />
						<circle cx="26" cy="0" r=".8" />
						<circle cx="0" cy="26" r=".8" />
						<circle cx="26" cy="26" r=".8" />
					</g>
				</pattern>
				<g id={corner}>
					<Corner />
				</g>
			</defs>
			<rect width="480" height="672" fill={`url(#${ground})`} />
			<rect width="480" height="672" fill={`url(#${dots})`} />
			<rect x="13" y="13" width="454" height="646" fill="none" stroke={gold} strokeWidth="2" />
			<rect x="21" y="21" width="438" height="630" fill="none" stroke={gold} strokeWidth=".7" />
			{cornerTransforms.map(transform => (
				<use key={transform} href={`#${corner}`} transform={transform} />
			))}
			<Medallion y={17} />
			<Medallion y={655} />
		</svg>
	);
}

export const redAndGold: DesignDefinition = {
	id: "red-and-gold",
	name: "Red and gold",
	className: "ic-design-red-and-gold",
	suits: ["wedding", "walima"],
	Ornaments: RedAndGoldOrnaments
};
