import { describe, expect, it } from "vitest";

import { toWhatsAppNumber, whatsAppShareUrl } from "@/features/sharing/utils/whatsapp";

describe("toWhatsAppNumber", () => {
	it.each([
		["a local mobile number", "01711223344", "8801711223344"],
		["a local number with spaces and dashes", "01711-223 344", "8801711223344"],
		["a local number without the leading 0", "1711223344", "8801711223344"],
		["a number with +880", "+880 1711-223344", "8801711223344"],
		["a number with 00880", "00880 1711 223344", "8801711223344"],
		["a number that starts with 880", "8801711223344", "8801711223344"],
		["a number in Bengali digits", "০১৭১১২২৩৩৪৪", "8801711223344"],
		["a number with brackets and dots", "(017) 11.22.33.44", "8801711223344"],
		["another country's number with +", "+44 20 7946 0958", "442079460958"],
		["another country's number with 00", "0044 20 7946 0958", "442079460958"]
	])("should give international digits for %s", (_, phone, expected) => {
		expect(toWhatsAppNumber(phone)).toBe(expected);
	});

	it.each([
		["an empty number", ""],
		["only spaces", "   "],
		["no digits", "+ - "],
		["too few digits (7 with the country code)", "+880 1234"],
		["too many digits (16)", "+1234567890123456"]
	])("should return null for %s", (_, phone) => {
		expect(toWhatsAppNumber(phone)).toBeNull();
	});

	it.each([
		["8 digits, the shortest allowed", "+12345678", "12345678"],
		["15 digits, the longest allowed", "+123456789012345", "123456789012345"]
	])("should accept %s", (_, phone, expected) => {
		expect(toWhatsAppNumber(phone)).toBe(expected);
	});
});

describe("whatsAppShareUrl", () => {
	it("should open a chat with the number and the message when the guest has a phone", () => {
		expect(
			whatsAppShareUrl("01711-223344", "Hello Rahim & family?\nhttps://invito.test/i/abc")
		).toBe(
			"https://wa.me/8801711223344?text=Hello%20Rahim%20%26%20family%3F%0Ahttps%3A%2F%2Finvito.test%2Fi%2Fabc"
		);
	});

	it.each([
		["no phone", ""],
		["a phone WhatsApp can't use", "12-34"]
	])("should open the share picker when the guest has %s", (_, phone) => {
		expect(whatsAppShareUrl(phone, "আসসালামু আলাইকুম")).toBe(
			"https://wa.me/?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE"
		);
	});
});
