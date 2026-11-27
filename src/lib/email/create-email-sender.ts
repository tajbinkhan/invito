import type { ServerEnv } from "@/lib/env/server-schema";

import { type SendAuthEmail, createAuthEmailSender } from "./auth-email";
import { createLogEmailSender } from "./log-email";

type EmailSenderOptions = {
	transport: ServerEnv["EMAIL_TRANSPORT"];
	nodeEnv: ServerEnv["NODE_ENV"];
	apiKey: string;
	from: string;
	/** Where the log transport writes. */
	logFile: string;
};

/**
 * The auth email sender for the chosen transport. Resend sends real email.
 * The log transport writes to a file for E2E tests and throws in production,
 * as a second guard behind the env schema.
 */
export function createEmailSender({
	transport,
	nodeEnv,
	apiKey,
	from,
	logFile
}: EmailSenderOptions): SendAuthEmail {
	if (transport === "resend") return createAuthEmailSender({ apiKey, from });
	if (nodeEnv === "production") {
		throw new Error("Production must send auth emails through Resend, not the log transport.");
	}
	return createLogEmailSender(logFile);
}
