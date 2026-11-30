import { Rosette } from "./ornaments";
import type { DesignDefinition, OrnamentsProps } from "@/features/designs/types/design";

// Design 2, "Green arch" (সবুজ মেহরাব): deep green ground with a star
// lattice, a double gold frame and a mosque arch with a finial at the top.

const gold = "#dab865";
const outerArch =
	"M36 646V160C36 112 96 98 156 80C198 68 226 54 240 30C254 54 282 68 324 80C384 98 444 112 444 160V646Z";
const innerArch =
	"M44 638V162C44 119 101 106 159 88C200 76 228 63 240 44C252 63 280 76 321 88C379 106 436 119 436 162V638Z";

function CornerRosette({ cx }: { cx: number }) {
	return (
		<>
			<Rosette
				cx={cx}
				cy={52}
				petals={8}
				radius={4}
				length={9}
				width={4}
				fill={gold}
				opacity=".9"
			/>
			<circle cx={cx} cy="52" r="3.4" fill={gold} />
		</>
	);
}

function GreenArchOrnaments({ idPrefix }: OrnamentsProps) {
	const ground = `${idPrefix}-ground`;
	const lattice = `${idPrefix}-lattice`;
	return (
		<svg className="ic-ornaments" viewBox="0 0 480 672" aria-hidden="true">
			<defs>
				<linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#11493a" />
					<stop offset="1" stopColor="#072820" />
				</linearGradient>
				<pattern id={lattice} width="40" height="40" patternUnits="userSpaceOnUse">
					<g fill="none" stroke={gold} strokeWidth=".7" opacity=".28">
						<rect x="12" y="12" width="16" height="16" />
						<rect x="12" y="12" width="16" height="16" transform="rotate(45 20 20)" />
						<path d="M0 20H8.7M31.3 20H40M20 0V8.7M20 31.3V40" />
					</g>
				</pattern>
			</defs>
			<rect width="480" height="672" fill={`url(#${ground})`} />
			<rect width="480" height="672" fill={`url(#${lattice})`} />
			<rect x="13" y="13" width="454" height="646" fill="none" stroke={gold} strokeWidth="1.8" />
			<rect x="19" y="19" width="442" height="634" fill="none" stroke={gold} strokeWidth=".6" />
			<path d={outerArch} fill="#0b3b2d" stroke={gold} strokeWidth="1.8" />
			<path d={innerArch} fill="none" stroke={gold} strokeWidth=".7" />
			<path d="M240 30V22" stroke={gold} strokeWidth="1.2" />
			<circle cx="240" cy="20" r="3.2" fill={gold} />
			<CornerRosette cx={84} />
			<CornerRosette cx={396} />
		</svg>
	);
}

export const greenArch: DesignDefinition = {
	id: "green-arch",
	name: "Green arch",
	className: "ic-design-green-arch",
	suits: ["wedding", "walima"],
	Ornaments: GreenArchOrnaments
};
