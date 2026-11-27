import { describe, expect, it } from "vitest";

import type { CardHonorees } from "@/features/card-content/types/card-content";
import { sealInitials } from "@/features/guest-page/utils/seal-initials";

describe("sealInitials", () => {
	it.each<[string, CardHonorees, string]>([
		[
			"a Bengali couple",
			{
				kind: "couple",
				first: { name: "রফিক আহমেদ", parents: "" },
				second: { name: "সামিয়া ইসলাম", parents: "" }
			},
			"র · সা"
		],
		[
			"an English couple",
			{
				kind: "couple",
				first: { name: "rafiq Ahmed", parents: "" },
				second: { name: "Nadia Islam", parents: "" }
			},
			"R · N"
		],
		[
			"an anniversary pair",
			{ kind: "pair", first: "সেলিম", second: "রিনা", milestone: "" },
			"সে · রি"
		],
		["one person", { kind: "person", name: "তানিয়া", milestone: "৫ম জন্মদিন" }, "তা"]
	])("should give the first letter of each name for %s", (_case, honorees, expected) => {
		expect(sealInitials(honorees)).toBe(expected);
	});

	it("should keep a Bengali letter with its vowel sign when a name starts with one", () => {
		const honorees: CardHonorees = { kind: "person", name: "কৃষ্ণা", milestone: "" };

		expect(sealInitials(honorees)).toBe("কৃ");
	});

	it.each<[string, CardHonorees]>([
		["no honorees", { kind: "none" }],
		["blank names", { kind: "pair", first: "  ", second: "", milestone: "" }]
	])("should be empty for %s", (_case, honorees) => {
		expect(sealInitials(honorees)).toBe("");
	});

	it("should skip a blank name and keep the other", () => {
		const honorees: CardHonorees = {
			kind: "couple",
			first: { name: "  ", parents: "" },
			second: { name: " Nadia", parents: "" }
		};

		expect(sealInitials(honorees)).toBe("N");
	});
});
