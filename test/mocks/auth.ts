import { HttpResponse, http } from "msw";

import { server } from "./server";

export const sendVerificationEmailUrl = "*/api/auth/send-verification-email";

// Makes the resend-verification endpoint answer with an error for the rest of
// the current test, as Better Auth does when it refuses a request.
export function failSendVerificationEmail(status: number, code?: string): void {
	server.use(
		http.post(sendVerificationEmailUrl, () =>
			HttpResponse.json(code ? { code, message: code } : {}, { status })
		)
	);
}
