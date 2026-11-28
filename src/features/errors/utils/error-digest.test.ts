import { describe, expect, it } from "vitest";

import { errorDigest } from "@/features/errors/utils/error-digest";

describe("errorDigest", () => {
	it("should return the digest when a server error carries one", () => {
		const error = Object.assign(new Error("hidden"), { digest: "4096731352" });

		expect(errorDigest(error)).toBe("4096731352");
	});

	it.each([
		["an Error without a digest", new Error("hidden")],
		["an empty digest", Object.assign(new Error("hidden"), { digest: "" })],
		["a digest that is not a string", { digest: 42 }],
		["a thrown string", "hidden"],
		["null", null],
		["undefined", undefined]
	])("should return null when the thrown value is %s", (_label, thrown) => {
		expect(errorDigest(thrown)).toBeNull();
	});
});
