// Browser APIs that jsdom lacks, installed once in `test/setup.ts`.

class ResizeObserverStub implements ResizeObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
}

export function installBrowserMocks() {
	globalThis.ResizeObserver ??= ResizeObserverStub;
}
