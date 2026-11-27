import { vi } from "vitest";

// Shared stand-in for `next/cache`, registered in `test/setup.ts`. Server
// Actions call these after a change; outside a Next.js request the real ones
// throw. Tests assert on the spies instead of mocking the module again.
export const refreshMock = vi.fn();
export const revalidatePathMock = vi.fn();

export const nextCacheMock = {
	refresh: refreshMock,
	revalidatePath: revalidatePathMock
};
