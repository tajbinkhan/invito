import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { installBrowserMocks } from "./mocks/browser";
import { nextFontGoogleMock } from "./mocks/next-font";
import { nextNavigationMock } from "./mocks/next-navigation";
import { server } from "./mocks/server";

vi.mock("next/navigation", () => nextNavigationMock);
vi.mock("next/font/google", () => nextFontGoogleMock);

installBrowserMocks();

beforeAll(() => {
	server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
	// Vitest globals are off, so Testing Library cannot register its own cleanup.
	cleanup();
	server.resetHandlers();
	vi.clearAllMocks();
});

afterAll(() => {
	server.close();
});
