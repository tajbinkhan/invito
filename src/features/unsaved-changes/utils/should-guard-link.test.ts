import { describe, expect, it } from "vitest";

import {
	type LinkClick,
	shouldGuardLink
} from "@/features/unsaved-changes/utils/should-guard-link";

const current = new URL("https://invito.test/events/abc");

function click(overrides: Partial<LinkClick> = {}): LinkClick {
	return {
		href: "https://invito.test/events",
		target: "",
		download: false,
		button: 0,
		metaKey: false,
		ctrlKey: false,
		shiftKey: false,
		altKey: false,
		...overrides
	};
}

describe("shouldGuardLink", () => {
	it("should guard a plain click to another page of the site", () => {
		expect(shouldGuardLink(click(), current)).toBe(true);
	});

	it("should guard a link to the same path with a different query", () => {
		expect(
			shouldGuardLink(click({ href: "https://invito.test/events/abc?tab=guests" }), current)
		).toBe(true);
	});

	it.each([
		["a link within the page", { href: "https://invito.test/events/abc#guests" }],
		["another site", { href: "https://wa.me/?text=hi" }],
		["a new tab", { target: "_blank" }],
		["a download", { download: true }],
		["a middle click", { button: 1 }],
		["a ctrl-click", { ctrlKey: true }],
		["a cmd-click", { metaKey: true }],
		["a shift-click", { shiftKey: true }],
		["an alt-click", { altKey: true }]
	])("should not guard %s", (_, overrides) => {
		expect(shouldGuardLink(click(overrides), current)).toBe(false);
	});

	it("should guard a link with target _self", () => {
		expect(shouldGuardLink(click({ target: "_self" }), current)).toBe(true);
	});
});
