import { describe, expect, it, vi } from "vitest";

import { BySession } from "@/features/auth/components/by-session";
import { getCurrentHost } from "@/features/auth/utils/session";

vi.mock("@/features/auth/utils/session", () => ({ getCurrentHost: vi.fn() }));

const signedIn = <p>For the host</p>;
const signedOut = <p>For visitors</p>;

describe("BySession", () => {
	it("should give the signed-in version to a signed-in host", async () => {
		vi.mocked(getCurrentHost).mockResolvedValue({
			id: "host-1",
			name: "Sample Host",
			email: "host@example.test"
		});

		expect(await BySession({ signedIn, signedOut })).toBe(signedIn);
	});

	it("should give the signed-out version to a visitor", async () => {
		vi.mocked(getCurrentHost).mockResolvedValue(null);

		expect(await BySession({ signedIn, signedOut })).toBe(signedOut);
	});
});
