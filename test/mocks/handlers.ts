import { type AnyHandler, HttpResponse, http } from "msw";

export const resendEmailsUrl = "https://api.resend.com/emails";

// Default network handlers shared by every test. Override one inside a single
// test with `server.use()`. Helpers for Resend are in `resend.ts`.
export const handlers: AnyHandler[] = [
	// Resend accepts every email unless a test says otherwise.
	http.post(resendEmailsUrl, () => HttpResponse.json({ id: "email-id" }))
];
