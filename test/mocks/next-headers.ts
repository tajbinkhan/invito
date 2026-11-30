import { vi } from "vitest";

// Shared stand-in for `next/headers`, registered in `test/setup.ts`. Outside a
// Next.js request the real `cookies()` throws. The store keeps cookies in a
// map for the length of one test: a test can seed one with `set` or check
// what an action set through the spies. `resetCookies` empties it after each test.
type StoredCookie = { name: string; value: string };

const jar = new Map<string, StoredCookie>();

export const cookieStoreMock = {
	get: vi.fn((name: string): StoredCookie | undefined => jar.get(name)),
	has: vi.fn((name: string): boolean => jar.has(name)),
	set: vi.fn((name: string, value: string, _options?: Record<string, unknown>) => {
		jar.set(name, { name, value });
	}),
	delete: vi.fn((name: string) => {
		jar.delete(name);
	})
};

export function resetCookies(): void {
	jar.clear();
}

export const nextHeadersMock = {
	cookies: vi.fn(async () => cookieStoreMock),
	headers: vi.fn(async () => new Headers())
};
