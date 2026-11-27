import { z } from "zod";

const email = "[^\\s@<>]+@[^\\s@<>]+\\.[^\\s@<>]+";
// "auth@example.com" or "Invito <auth@example.com>", the two forms Resend takes.
const emailFromPattern = new RegExp(`^(?:${email}|[^<>]+<${email}>)$`);

export const emailTransports = ["resend", "log"] as const;

const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);

function isSecureOrLocal(url: string): boolean {
	if (!URL.canParse(url)) {
		// The URL rule on BETTER_AUTH_URL reports this one.
		return true;
	}
	const { protocol, hostname } = new URL(url);
	return protocol === "https:" || localHosts.has(hostname);
}

// Server-only variables. Never give these the NEXT_PUBLIC_ prefix. Document
// each new variable in .env.example and README.md.
// Kept apart from server.ts so tests can check the schema without parsing
// process.env. Relative imports only: next.config.ts loads this file.
export const serverEnvSchema = z
	.object({
		// Set by Next.js and Vercel, not by .env.local.
		NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
		DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: "must be a postgresql:// URL" }),
		BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 characters"),
		BETTER_AUTH_URL: z.url({ protocol: /^https?$/, error: "must be an http:// or https:// URL" }),
		GOOGLE_CLIENT_ID: z.string(),
		GOOGLE_CLIENT_SECRET: z.string(),
		RESEND_API_KEY: z.string().regex(/^re_.+/, "must be a Resend API key, starting with re_"),
		EMAIL_FROM: z
			.string()
			.trim()
			.regex(emailFromPattern, 'must be an email address or "Name <email address>"'),
		// "log" writes auth emails to a local file instead of sending them, for
		// E2E tests. Production always sends through Resend.
		EMAIL_TRANSPORT: z.enum(emailTransports).default("resend")
	})
	.superRefine((env, context) => {
		if (env.NODE_ENV === "production" && env.EMAIL_TRANSPORT !== "resend") {
			context.addIssue({
				code: "custom",
				path: ["EMAIL_TRANSPORT"],
				message: "must be resend in production"
			});
		}
		// Better Auth marks cookies Secure only for an https:// base URL.
		// localhost stays allowed because `next build` and `next typegen` run as
		// production on a developer's machine too.
		if (env.NODE_ENV === "production" && !isSecureOrLocal(env.BETTER_AUTH_URL)) {
			context.addIssue({
				code: "custom",
				path: ["BETTER_AUTH_URL"],
				message: "must be an https:// URL in production"
			});
		}
	});

export type ServerEnv = z.output<typeof serverEnvSchema>;
