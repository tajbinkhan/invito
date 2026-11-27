import type { AuthEmailKind } from "../../src/lib/email/auth-email";
import { authEmailLogFile, readLoggedEmails } from "../../src/lib/email/log-email";
import { expect } from "@playwright/test";

// The E2E dev server runs with EMAIL_TRANSPORT=log, so auth emails land in a
// file instead of an inbox (playwright.config.ts). Returns the link in the
// newest email of that kind to that address, waiting for it to arrive.
export async function waitForEmailLink(to: string, kind: AuthEmailKind): Promise<string> {
	let link: string | undefined;
	await expect
		.poll(
			async () => {
				const emails = await readLoggedEmails(authEmailLogFile);
				link = emails.findLast(email => email.to === to && email.kind === kind)?.url;
				return link;
			},
			{ message: `No ${kind} email to ${to} in ${authEmailLogFile}`, timeout: 15_000 }
		)
		.toBeDefined();
	// The link starts with BETTER_AUTH_URL, which may name another port than the
	// one Playwright serves. Keep the path and query only, for page.goto.
	const { pathname, search } = new URL(link ?? "");
	return `${pathname}${search}`;
}
