// @vitest-environment node
import { captureResendEmails, rejectResendEmails } from "../../../test/mocks/resend";
import { describe, expect, it } from "vitest";

import { createAuthEmailSender } from "@/lib/email/auth-email";

const sendAuthEmail = createAuthEmailSender({
	apiKey: "re_test_key",
	from: "Invito <auth@example.test>"
});

const url = "http://localhost:3000/api/auth/verify-email?token=abc&callbackURL=%2Femail-verified";

describe("createAuthEmailSender", () => {
	it.each([
		["verify-email", "Verify your email for Invito"],
		["reset-password", "Reset your Invito password"],
		["sign-in-link", "Your Invito sign-in link"]
	] as const)("should send the %s email with its subject and link", async (kind, subject) => {
		const sent = captureResendEmails();

		await sendAuthEmail({ to: "amina@example.com", kind, url });

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			from: "Invito <auth@example.test>",
			to: "amina@example.com",
			subject
		});
		expect(sent[0].text).toContain(url);
		expect(sent[0].html).toContain(
			'href="http://localhost:3000/api/auth/verify-email?token=abc&amp;callbackURL=%2Femail-verified"'
		);
	});

	it("should throw without the link in the message when Resend refuses the email", async () => {
		rejectResendEmails();

		const send = sendAuthEmail({ to: "amina@example.com", kind: "verify-email", url });

		await expect(send).rejects.toThrow(
			"Resend could not send the verify-email email: API key is invalid"
		);
		await expect(send).rejects.not.toThrow(/token=/);
	});
});
