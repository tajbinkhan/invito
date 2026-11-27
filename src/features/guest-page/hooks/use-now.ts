"use client";

import { useSyncExternalStore } from "react";

// The current time in whole seconds, ticking once a second. Null on the
// server and during hydration, so the server never reads the clock (Cache
// Components) and server and client markup match.

function subscribe(onTick: () => void) {
	const timer = window.setInterval(onTick, 1000);
	return () => window.clearInterval(timer);
}

function currentSecond(): number {
	return Math.floor(Date.now() / 1000);
}

function noTimeOnServer(): null {
	return null;
}

/** Now, refreshed every second, or null before the page has hydrated. */
export function useNow(): Date | null {
	const seconds = useSyncExternalStore<number | null>(subscribe, currentSecond, noTimeOnServer);
	return seconds === null ? null : new Date(seconds * 1000);
}
