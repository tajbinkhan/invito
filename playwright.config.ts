import { defineConfig, devices } from "@playwright/test";

// The E2E host account and the database cleanup read .env.local. The dev
// server that Playwright starts loads it on its own.
try {
	process.loadEnvFile(".env.local");
} catch {
	// No .env.local (CI): use the environment as it is.
}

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
	projects: [
		// Signs the E2E host in once and saves the session to e2e/.auth/host.json.
		{ name: "setup", testMatch: /fixtures\/auth\.setup\.ts/ },
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"], storageState: "e2e/.auth/host.json" },
			dependencies: ["setup"]
		}
	],
	webServer: {
		command: "pnpm dev",
		url: baseURL,
		// The log transport writes auth emails to a file the tests read, so E2E
		// never sends real email. A server someone else started could be using
		// Resend, so it is never reused.
		env: { PORT: String(port), EMAIL_TRANSPORT: "log" },
		reuseExistingServer: false,
		timeout: 120_000
	}
});
