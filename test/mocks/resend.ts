import { HttpResponse, http } from "msw";

import { resendEmailsUrl } from "./handlers";
import { server } from "./server";

// The fields of a Resend send request that tests look at.
export type SentEmail = {
	from: string;
	to: string | string[];
	subject: string;
	html: string;
	text: string;
};

// Records every email sent to Resend during one test and returns the list.
export function captureResendEmails(): SentEmail[] {
	const sent: SentEmail[] = [];
	server.use(
		http.post(resendEmailsUrl, async ({ request }) => {
			sent.push((await request.json()) as SentEmail);
			return HttpResponse.json({ id: `email-${sent.length}` });
		})
	);
	return sent;
}

// Makes Resend refuse every email in one test, as it does for a bad API key.
export function rejectResendEmails(): void {
	server.use(
		http.post(resendEmailsUrl, () =>
			HttpResponse.json(
				{ statusCode: 401, name: "validation_error", message: "API key is invalid" },
				{ status: 401 }
			)
		)
	);
}

// Finds the first link in an email's text body.
export function linkIn(email: SentEmail): string {
	const match = /https?:\/\/\S+/.exec(email.text);
	if (!match) {
		throw new Error(`No link in the email "${email.subject}"`);
	}
	return match[0];
}
