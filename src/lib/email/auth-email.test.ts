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
		["sign-in-link", "Your Invito sign-in link"],
		["verify-new-email", "Confirm your new email for Invito"]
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

	it("should name the new address when it sends the email change confirmation to the current one", async () => {
		const sent = captureResendEmails();

		await sendAuthEmail({
			to: "amina@example.com",
			kind: "confirm-email-change",
			newEmail: "amina.new@example.com",
			url
		});

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			to: "amina@example.com",
			subject: "Confirm the email change for your Invito account"
		});
		expect(sent[0].text).toContain("amina.new@example.com");
		expect(sent[0].text).toContain(url);
	});

	it("should escape the new address in the HTML of the email change confirmation", async () => {
		const sent = captureResendEmails();

		await sendAuthEmail({
			to: "amina@example.com",
			kind: "confirm-email-change",
			newEmail: '"<b>"@example.com',
			url
		});

		expect(sent[0].html).toContain("&quot;&lt;b&gt;&quot;@example.com");
		expect(sent[0].html).not.toContain("<b>");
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
