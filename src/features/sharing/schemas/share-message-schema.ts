import { z } from "zod";

import { shareMessagePlaceholders } from "@/features/sharing/utils/share-message";

// The share message form's schema. The same schema validates the form in the
// browser and the Server Action.

export const shareMessageMaxLength = 1000;

export const shareMessageSchema = z.object({
	template: z
		.string()
		.trim()
		.min(1, "Write a message, or use the default one")
		.max(shareMessageMaxLength, `Use at most ${shareMessageMaxLength} characters`)
		.refine(
			value => value.includes(shareMessagePlaceholders.link),
			`Keep ${shareMessagePlaceholders.link} in the message so each guest gets their link`
		)
});

export type ShareMessageValues = z.infer<typeof shareMessageSchema>;
