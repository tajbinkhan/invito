import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

type LogoProps = {
	className?: string;
	/** Where the logo leads: home by default, Your events on host screens. */
	href?: string;
};

/**
 * The Invito mark (the sealed envelope) and wordmark. The mark is
 * src/app/icon.svg, which Next.js serves at /icon.svg as the site icon.
 */
export function Logo({ className, href = "/" }: LogoProps) {
	return (
		<Link
			href={href}
			className={cn(
				"font-heading focus-visible:ring-ring/50 inline-flex items-center gap-2 rounded-md text-2xl font-medium italic outline-none focus-visible:ring-3",
				className
			)}
		>
			<Image src="/icon.svg" alt="" width={28} height={28} unoptimized priority />
			Invito
		</Link>
	);
}
