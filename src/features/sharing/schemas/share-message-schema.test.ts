import { describe, expect, it } from "vitest";

import {
	shareMessageMaxLength,
	shareMessageSchema
} from "@/features/sharing/schemas/share-message-schema";

describe("shareMessageSchema", () => {
	it("should accept a message with the link placeholder and trim it", () => {
		const result = shareMessageSchema.safeParse({ template: "  Dear {guest}, {link}  " });

		expect(result.success && result.data).toEqual({ template: "Dear {guest}, {link}" });
	});

	it.each([
		["an empty message", "", "Write a message, or use the default one"],
		["only spaces", "   ", "Write a message, or use the default one"],
		[
			"a message without {link}",
			"Dear {guest}, see you there",
			"Keep {link} in the message so each guest gets their link"
		],
		[
			"a message one character too long",
			`{link}${"a".repeat(shareMessageMaxLength - 5)}`,
			`Use at most ${shareMessageMaxLength} characters`
		]
	])("should reject %s", (_, template, message) => {
		const result = shareMessageSchema.safeParse({ template });

		expect(result.success).toBe(false);
		expect(result.error?.issues[0].message).toBe(message);
	});

	it("should accept a message of exactly the longest length", () => {
		const template = `{link}${"a".repeat(shareMessageMaxLength - 6)}`;

		expect(shareMessageSchema.safeParse({ template }).success).toBe(true);
	});
});
