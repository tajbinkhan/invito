import type { GuestPageText } from "@/features/guest-page/utils/guest-page-text";

type GuestGreetingProps = {
	text: Pick<GuestPageText, "dear" | "unnamedGreeting">;
	/** Null on the event link, where the greeting names no one. */
	guestName: string | null;
	nameClassName?: string;
	dearClassName?: string;
};

/** "Dear {name}" for a guest, or the greeting that names no one on the event link. */
export function GuestGreeting({
	text,
	guestName,
	nameClassName,
	dearClassName
}: GuestGreetingProps) {
	if (guestName === null) return <span className={nameClassName}>{text.unnamedGreeting}</span>;
	return (
		<>
			<span className={dearClassName}>{text.dear} </span>
			<span className={nameClassName}>{guestName}</span>
		</>
	);
}
