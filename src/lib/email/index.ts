import { serverEnv } from "@/lib/env/server";

import { createEmailSender } from "./create-email-sender";
import { authEmailLogFile } from "./log-email";

// The app's sender for the auth emails (verify, reset, sign-in link). Server only.
// EMAIL_TRANSPORT picks Resend (the default) or the E2E log file.
export const sendAuthEmail = createEmailSender({
	transport: serverEnv.EMAIL_TRANSPORT,
	nodeEnv: serverEnv.NODE_ENV,
	apiKey: serverEnv.RESEND_API_KEY,
	from: serverEnv.EMAIL_FROM,
	logFile: authEmailLogFile
});
