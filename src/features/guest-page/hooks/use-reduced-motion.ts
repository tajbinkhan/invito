"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
	const list = window.matchMedia(query);
	list.addEventListener("change", onChange);
	return () => list.removeEventListener("change", onChange);
}

/**
 * Whether the guest has asked their device to reduce motion. The server
 * cannot know, so it renders the full motion path and the browser corrects
 * it on hydration; CSS covers the moment before that (guest-page.css).
 */
export function useReducedMotion(): boolean {
	return useSyncExternalStore(
		subscribe,
		() => window.matchMedia(query).matches,
		() => false
	);
}
