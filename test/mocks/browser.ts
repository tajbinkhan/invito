// Browser APIs that jsdom lacks, installed once in `test/setup.ts`.

class ResizeObserverStub implements ResizeObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
}

let reducedMotion = false;

/** Turns the guest's "reduce motion" setting on or off. Reset after each test. */
export function setReducedMotion(on: boolean) {
	reducedMotion = on;
}

export function resetBrowserMocks() {
	reducedMotion = false;
}

// Answers only the reduced-motion query; every other query does not match.
function matchMediaStub(query: string): MediaQueryList {
	return {
		matches: reducedMotion && query.includes("prefers-reduced-motion: reduce"),
		media: query,
		onchange: null,
		addEventListener() {},
		removeEventListener() {},
		addListener() {},
		removeListener() {},
		dispatchEvent: () => false
	};
}

export function installBrowserMocks() {
	globalThis.ResizeObserver ??= ResizeObserverStub;
	// Server-side test files run in Node, which has no window.
	if (typeof window !== "undefined") window.matchMedia ??= matchMediaStub;
}
