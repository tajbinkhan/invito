import type { z } from "zod";

type EnvSource = Record<string, string | undefined>;

// Validate environment variables against a schema. Blank values count as
// missing. On failure it throws one error that lists every bad variable, so
// the app stops at startup with a message that says what to fix.
export function parseEnv<Schema extends z.ZodObject>(
	schema: Schema,
	source: EnvSource
): z.output<Schema> {
	const values: EnvSource = {};
	for (const name of Object.keys(schema.shape)) {
		const value = source[name];
		values[name] = value === undefined || value.trim() === "" ? undefined : value;
	}

	const result = schema.safeParse(values);
	if (result.success) {
		return result.data;
	}

	const problems = result.error.issues.map(issue => {
		const name = issue.path.join(".");
		return values[name] === undefined ? `  - ${name} is missing` : `  - ${name}: ${issue.message}`;
	});

	throw new Error(
		[
			"Invalid environment variables:",
			...problems,
			"Set them in .env.local. See .env.example for the full list."
		].join("\n")
	);
}
