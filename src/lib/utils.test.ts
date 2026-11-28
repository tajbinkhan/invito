import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
	it.each(["text-small", "text-body"])(
		"should keep the text colour when %s sets the size",
		size => {
			expect(cn("text-primary-foreground", size)).toBe(`text-primary-foreground ${size}`);
		}
	);

	it("should let a later theme size replace an earlier one", () => {
		expect(cn("text-sm", "text-body")).toBe("text-body");
	});
});
