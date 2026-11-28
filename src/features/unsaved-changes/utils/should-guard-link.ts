// Which link clicks leave the page while the host has unsaved edits. Only
// plain clicks that would take the same tab to another page of this site need
// a prompt: new tabs, downloads and links within the page lose nothing.

export type LinkClick = {
	/** The link's resolved href. */
	href: string;
	target: string;
	download: boolean;
	button: number;
	metaKey: boolean;
	ctrlKey: boolean;
	shiftKey: boolean;
	altKey: boolean;
};

/** True when the click would navigate this tab to another path on the current origin. */
export function shouldGuardLink(click: LinkClick, current: URL): boolean {
	if (click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) {
		return false;
	}
	if (click.download || (click.target !== "" && click.target !== "_self")) return false;
	let next: URL;
	try {
		next = new URL(click.href, current);
	} catch {
		return false;
	}
	if (next.origin !== current.origin) return false;
	return next.pathname !== current.pathname || next.search !== current.search;
}
