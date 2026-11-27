// @vitest-environment node
import { captureResendEmails } from "../../../test/mocks/resend";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createEmailSender } from "@/lib/email/create-email-sender";
import { readLoggedEmails } from "@/lib/email/log-email";

const url = "http://localhost:3000/api/auth/verify-email?token=abc";

describe("createEmailSender", () => {
	let folder: string;
	let logFile: string;

	beforeEach(async () => {
		folder = await mkdtemp(join(tmpdir(), "invito-emails-"));
		logFile = join(folder, "nested", "auth-emails.jsonl");
	});

	afterEach(async () => {
		await rm(folder, { recursive: true, force: true });
	});

	const resendOptions = { apiKey: "re_test_key", from: "Invito <auth@example.test>" };

	it("should send through Resend when the transport is resend", async () => {
		const sent = captureResendEmails();
		const send = createEmailSender({
			transport: "resend",
			nodeEnv: "production",
			logFile,
			...resendOptions
		});

		await send({ to: "amina@example.com", kind: "verify-email", url });

		expect(sent).toHaveLength(1);
		await expect(readFile(logFile, "utf8")).rejects.toThrow();
	});

	it("should write each email to the log file and send nothing when the transport is log", async () => {
		const sent = captureResendEmails();
		const send = createEmailSender({
			transport: "log",
			nodeEnv: "development",
			logFile,
			...resendOptions
		});

		await send({ to: "amina@example.com", kind: "verify-email", url });
		await send({ to: "amina@example.com", kind: "reset-password", url: `${url}&reset` });

		expect(sent).toEqual([]);
		expect(await readLoggedEmails(logFile)).toEqual([
			{ to: "amina@example.com", kind: "verify-email", url },
			{ to: "amina@example.com", kind: "reset-password", url: `${url}&reset` }
		]);
	});

	it("should return no emails when nothing has been logged yet", async () => {
		expect(await readLoggedEmails(logFile)).toEqual([]);
	});

	it("should refuse the log transport in production", () => {
		expect(() =>
			createEmailSender({ transport: "log", nodeEnv: "production", logFile, ...resendOptions })
		).toThrow("Production must send auth emails through Resend");
	});
});
