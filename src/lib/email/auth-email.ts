import { Resend } from "resend";

import { signInLinkExpiresInMinutes } from "@/lib/auth/auth-paths";

// The emails the app sends. Resend sends nothing else: guests never get email
// from Invito. Changing the account email takes two: "confirm-email-change"
// to the current address, then "verify-new-email" to the new one.
export type AuthEmailKind =
	"verify-email" | "reset-password" | "sign-in-link" | "confirm-email-change" | "verify-new-email";

export type AuthEmail =
	| { to: string; kind: Exclude<AuthEmailKind, "confirm-email-change">; url: string }
	// Names the new address, so an owner who did not ask for the change sees
	// where someone tried to move their account.
	| { to: string; kind: "confirm-email-change"; url: string; newEmail: string };

export type SendAuthEmail = (email: AuthEmail) => Promise<void>;

type AuthEmailSenderOptions = {
	apiKey: string;
	from: string;
};

type EmailContent = {
	subject: string;
	intro: string;
	action: string;
	outro: string;
};

const contentByKind: Record<Exclude<AuthEmailKind, "confirm-email-change">, EmailContent> = {
	"verify-email": {
		subject: "Verify your email for Invito",
		intro: "Open this link to verify your email address and finish creating your Invito account.",
		action: "Verify email",
		outro: "The link works for one hour. If you did not create an account, ignore this email."
	},
	"reset-password": {
		subject: "Reset your Invito password",
		intro: "Open this link to choose a new password for your Invito account.",
		action: "Reset password",
		outro: "The link works for one hour. If you did not ask for this, ignore this email."
	},
	"sign-in-link": {
		subject: "Your Invito sign-in link",
		intro: "Open this link to sign in to your Invito account.",
		action: "Sign in",
		outro: `The link works once, for ${signInLinkExpiresInMinutes} minutes. If you did not ask to sign in, ignore this email.`
	},
	"verify-new-email": {
		subject: "Confirm your new email for Invito",
		intro:
			"Open this link to make this address the email of your Invito account. Until you do, the account keeps its old email.",
		action: "Use this email",
		outro: "The link works for one hour. If you did not ask for this, ignore this email."
	}
};

function contentFor(email: AuthEmail): EmailContent {
	if (email.kind !== "confirm-email-change") return contentByKind[email.kind];
	return {
		subject: "Confirm the email change for your Invito account",
		intro: `Someone asked to change the email of your Invito account to ${email.newEmail}. Open this link to confirm, and we will send a last link to the new address.`,
		action: "Confirm the change",
		outro:
			"The link works for one hour. If you did not ask for this, ignore this email and your account keeps this address. Someone may be signed in as you, so change your password."
	};
}

function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

function toText({ intro, outro }: EmailContent, url: string): string {
	return `${intro}\n\n${url}\n\n${outro}\n`;
}

function toHtml({ intro, action, outro }: EmailContent, url: string): string {
	const href = escapeHtml(url);
	return [
		`<p>${escapeHtml(intro)}</p>`,
		`<p><a href="${href}">${escapeHtml(action)}</a></p>`,
		`<p>Or paste this link into your browser:<br>${href}</p>`,
		`<p>${escapeHtml(outro)}</p>`
	].join("\n");
}

// Builds the function Better Auth calls to send its emails through Resend.
// It throws when Resend refuses the email, so a failure is never silent.
export function createAuthEmailSender({ apiKey, from }: AuthEmailSenderOptions): SendAuthEmail {
	const resend = new Resend(apiKey);

	return async email => {
		const { to, kind, url } = email;
		const content = contentFor(email);
		const { error } = await resend.emails.send({
			from,
			to,
			subject: content.subject,
			text: toText(content, url),
			html: toHtml(content, url)
		});
		if (error) {
			throw new Error(`Resend could not send the ${kind} email: ${error.message}`);
		}
	};
}
