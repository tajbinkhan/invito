import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname } from "node:path";

import type { AuthEmail, SendAuthEmail } from "./auth-email";

/**
 * Where the log transport writes auth emails, one JSON object per line. It is
 * inside Playwright's output folder, which git ignores.
 */
export const authEmailLogFile = "test-results/auth-emails.jsonl";

// Writes each email to a local file instead of sending it, so E2E tests can
// open the links in it without a real inbox. Never used in production: the
// env schema and createEmailSender both refuse it there.
export function createLogEmailSender(logFile: string): SendAuthEmail {
	return async ({ to, kind, url }) => {
		await mkdir(dirname(logFile), { recursive: true });
		await appendFile(logFile, `${JSON.stringify({ to, kind, url })}\n`, "utf8");
	};
}

/** Every email the log transport has written, oldest first. */
export async function readLoggedEmails(logFile: string): Promise<AuthEmail[]> {
	let text: string;
	try {
		text = await readFile(logFile, "utf8");
	} catch {
		return [];
	}
	return text
		.split("\n")
		.filter(line => line.trim() !== "")
		.map(line => JSON.parse(line) as AuthEmail);
}
