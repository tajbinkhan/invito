import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getHostFromHeaders } from "@/lib/auth/get-host";

import { config, proxy } from "./proxy";

vi.mock("@/lib/auth", () => ({ auth: {} }));
vi.mock("@/lib/auth/get-host", () => ({ getHostFromHeaders: vi.fn() }));

const host = { id: "host-1", name: "Sample Host", email: "host@example.test" };

describe("proxy", () => {
	beforeEach(() => {
		vi.mocked(getHostFromHeaders).mockReset();
	});

	it.each(["/sign-in", "/sign-up", "/forgot-password", "/check-email", "/sign-in-link"])(
		"should send a signed-in host from %s to their events before the page renders",
		async path => {
			vi.mocked(getHostFromHeaders).mockResolvedValue(host);

			const response = await proxy(new NextRequest(`https://invito.test${path}`));

			expect(response.status).toBe(307);
			expect(response.headers.get("location")).toBe("https://invito.test/events");
		}
	);

	it("should let a signed-out visitor through to the page", async () => {
		vi.mocked(getHostFromHeaders).mockResolvedValue(null);

		const response = await proxy(new NextRequest("https://invito.test/sign-in"));

		expect(response.status).toBe(200);
		expect(response.headers.get("location")).toBeNull();
		expect(response.headers.get("x-middleware-next")).toBe("1");
	});

	it("should run only on the signed-out pages, not the email-link landing pages", () => {
		expect(config.matcher).toEqual([
			"/sign-in",
			"/sign-up",
			"/forgot-password",
			"/check-email",
			"/sign-in-link"
		]);
		expect(config.matcher).not.toContain("/email-verified");
		expect(config.matcher).not.toContain("/reset-password");
	});
});
