import { cn } from "@/lib/utils";

/** The gold arch drawn over empty states: a doorway waiting for its first guest. */
export function ArchArt({ className }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 72 72"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			aria-hidden="true"
			className={cn("text-gold size-18", className)}
		>
			<path d="M14 66V30a22 22 0 0 1 44 0v36z" />
			<path d="M20 66V31a16 16 0 0 1 32 0v35" />
			<path d="M36 9v6M30 40h12M33 46h6" />
			<circle cx="36" cy="22" r="2" />
		</svg>
	);
}
