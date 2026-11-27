import { vi } from "vitest";

// Shared stand-in for `next/navigation`, registered in `test/setup.ts`.
// Tests read or override these spies instead of mocking the module again.
export const routerMock = {
	push: vi.fn(),
	replace: vi.fn(),
	refresh: vi.fn(),
	back: vi.fn(),
	forward: vi.fn(),
	prefetch: vi.fn()
};

export const nextNavigationMock = {
	useRouter: vi.fn(() => routerMock),
	usePathname: vi.fn(() => "/"),
	useSearchParams: vi.fn(() => new URLSearchParams()),
	useParams: vi.fn(() => ({})),
	redirect: vi.fn(),
	permanentRedirect: vi.fn(),
	notFound: vi.fn()
};
