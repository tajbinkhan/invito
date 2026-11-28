import { describe, expect, it } from "vitest";

import {
	emailChangeLinkResult,
	resetLinkResult,
	signInLinkResult,
	verifyLinkResult
} from "@/features/auth/utils/email-link-result";

describe("verifyLinkResult", () => {
	it.each([
		[{}, "verified"],
		[{ error: "TOKEN_EXPIRED" }, "expired"],
		[{ error: "INVALID_TOKEN" }, "invalid"],
		[{ error: "USER_NOT_FOUND" }, "invalid"],
		[{ error: ["TOKEN_EXPIRED", "INVALID_TOKEN"] }, "expired"]
	])("should read %j as %s", (searchParams, result) => {
		expect(verifyLinkResult(searchParams)).toBe(result);
	});
});

describe("emailChangeLinkResult", () => {
	it.each([
		[{ step: "confirmed" }, "confirmed"],
		[{ step: "changed" }, "changed"],
		[{ step: ["changed", "confirmed"] }, "changed"],
		[{ step: "confirmed", error: "TOKEN_EXPIRED" }, "expired"],
		[{ step: "changed", error: "INVALID_TOKEN" }, "invalid"],
		[{ step: "confirmed", error: "INVALID_USER" }, "invalid"],
		[{ step: "something-else" }, "invalid"],
		[{}, "invalid"]
	])("should read %j as %s", (searchParams, result) => {
		expect(emailChangeLinkResult(searchParams)).toBe(result);
	});
});

describe("resetLinkResult", () => {
	it("should give the token when the link was valid", () => {
		expect(resetLinkResult({ token: "abc" })).toEqual({ ok: true, token: "abc" });
	});

	it.each([
		["an error", { error: "INVALID_TOKEN", token: "abc" }],
		["no token", {}],
		["an empty token", { token: "" }]
	])("should refuse the link when it has %s", (_label, searchParams) => {
		expect(resetLinkResult(searchParams)).toEqual({ ok: false });
	});
});

describe("signInLinkResult", () => {
	it.each([
		[{}, "request"],
		[{ error: "" }, "request"],
		[{ error: "INVALID_TOKEN" }, "invalid"],
		[{ error: "new_user_signup_disabled" }, "invalid"],
		[{ error: ["INVALID_TOKEN"] }, "invalid"]
	])("should read %j as %s", (searchParams, result) => {
		expect(signInLinkResult(searchParams)).toBe(result);
	});
});
