import { defineConfig, devices } from "@playwright/test";

// Next.js reads PORT too, so one variable picks the port for both the server
// and the tests. Never point this at production.
const port = Number(process.env.PORT ?? 3102);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
	testDir: "./e2e",
	testMatch: "**/*.spec.ts",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? "github" : "list",
	use: {
		baseURL,
		trace: "on-first-retry"
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm dev",
		url: baseURL,
		env: { PORT: String(port) },
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
