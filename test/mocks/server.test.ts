import { HttpResponse, http } from "msw";
import { describe, expect, it, vi } from "vitest";

import { server } from "./server";

describe("MSW server", () => {
	it("should answer a request with the handler a test adds through server.use", async () => {
		server.use(http.get("https://api.example.test/ping", () => HttpResponse.json({ ok: true })));

		const response = await fetch("https://api.example.test/ping");

		expect(await response.json()).toEqual({ ok: true });
	});

	it("should reject a request when no handler matches it", async () => {
		// MSW also logs the unhandled request; keep that out of the test output.
		const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

		const request = fetch("https://api.example.test/unhandled");

		await expect(request).rejects.toMatchObject({
			cause: expect.objectContaining({ message: expect.stringContaining("[MSW] Cannot bypass") })
		});
		consoleError.mockRestore();
	});
});
