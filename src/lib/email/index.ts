import { serverEnv } from "@/lib/env/server";

import { createAuthEmailSender } from "./auth-email";

// The app's sender for the verify-email and reset-password emails. Server only.
export const sendAuthEmail = createAuthEmailSender({
	apiKey: serverEnv.RESEND_API_KEY,
	from: serverEnv.EMAIL_FROM
});
