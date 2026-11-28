import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

type LogoProps = {
	className?: string;
};

/**
 * The Invito mark (the sealed envelope) and wordmark, linking home. The mark
 * is src/app/icon.svg, which Next.js serves at /icon.svg as the site icon.
 */
export function Logo({ className }: LogoProps) {
	return (
		<Link
			href="/"
			className={cn("font-heading inline-flex items-center gap-2 text-lg font-semibold", className)}
		>
			<Image src="/icon.svg" alt="" width={28} height={28} unoptimized priority />
			Invito
		</Link>
	);
}
