import { describe, expect, it } from "vitest";

import {
	guestDetailsSchema,
	maxPastedGuests,
	maxPastedLines,
	newGuestSchema,
	pastedGuestsSchema,
	pastedLineMaxLength
} from "@/features/invitations/schemas/guest-schemas";

const firstMessage = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
	result.error?.issues[0]?.message;

describe("newGuestSchema", () => {
	it("should accept a name with or without a phone number", () => {
		expect(newGuestSchema.safeParse({ name: " Rahim Uddin ", phone: "" }).data).toEqual({
			name: "Rahim Uddin",
			phone: ""
		});
		expect(newGuestSchema.safeParse({ name: "Rahim", phone: "+880 1711-223344" }).success).toBe(
			true
		);
	});

	it.each([
		[{ name: "", phone: "" }, "Enter the guest's name"],
		[{ name: "   ", phone: "" }, "Enter the guest's name"],
		[{ name: "a".repeat(101), phone: "" }, "Use at most 100 characters"],
		[{ name: "Rahim", phone: "call me" }, "Enter a valid phone number"],
		[{ name: "Rahim", phone: "1".repeat(21) }, "Use at most 20 characters"]
	])("should reject %j", (input, message) => {
		expect(firstMessage(newGuestSchema.safeParse(input))).toBe(message);
	});

	it("should accept a name of exactly 100 characters", () => {
		expect(newGuestSchema.safeParse({ name: "a".repeat(100), phone: "" }).success).toBe(true);
	});
});

describe("guestDetailsSchema", () => {
	it.each([1, 50, undefined])("should accept a seat limit of %j", seatLimit => {
		const result = guestDetailsSchema.safeParse({ name: "Rahim", phone: "", seatLimit });

		expect(result.success).toBe(true);
		expect(result.data?.seatLimit).toBe(seatLimit);
	});

	it.each([
		[0, "Allow at least 1 seat"],
		[51, "Use at most 50 seats"],
		[2.5, "Use a whole number"]
	])("should reject a seat limit of %j", (seatLimit, message) => {
		expect(
			firstMessage(guestDetailsSchema.safeParse({ name: "Rahim", phone: "", seatLimit }))
		).toBe(message);
	});
});

describe("pastedGuestsSchema", () => {
	it("should turn the pasted text into guests", () => {
		const result = pastedGuestsSchema.safeParse({
			text: "Rahim Uddin 01711223344\n\nSelina Begum"
		});

		expect(result.data).toEqual({
			guests: [
				{ name: "Rahim Uddin", phone: "01711223344" },
				{ name: "Selina Begum", phone: "" }
			]
		});
	});

	it.each(["", " \n \n"])("should ask for at least one name when the text is %j", text => {
		expect(firstMessage(pastedGuestsSchema.safeParse({ text }))).toBe(
			"Paste at least one guest's name"
		);
	});

	it("should point at a line that has a phone number but no name", () => {
		const result = pastedGuestsSchema.safeParse({ text: "Rahim Uddin\n01711223344" });

		expect(firstMessage(result)).toBe("Line 2 has a phone number but no name.");
	});

	it("should point at the first bad line and count the others", () => {
		const result = pastedGuestsSchema.safeParse({
			text: `Rahim\n${"a".repeat(101)}\n01711223344\n${"b".repeat(101)}`
		});

		expect(firstMessage(result)).toBe(
			"Line 2: Use at most 100 characters. 2 more lines need fixing."
		);
	});

	it.each([
		[maxPastedGuests, true],
		[maxPastedGuests + 1, false]
	])("should accept %j guests in one paste: %j", (count, accepted) => {
		const text = Array.from({ length: count }, (_, index) => `Guest ${index + 1}`).join("\n");

		const result = pastedGuestsSchema.safeParse({ text });

		expect(result.success).toBe(accepted);
		if (!accepted) {
			expect(firstMessage(result)).toBe(`Paste at most ${maxPastedGuests} guests at a time`);
		}
	});

	it.each([
		[pastedLineMaxLength, "Line 2: Use at most 100 characters."],
		[pastedLineMaxLength + 1, `Line 2 is too long. Use at most ${pastedLineMaxLength} characters.`]
	])("should check a %j-character line as %j", (length, message) => {
		const text = `Rahim\n${"a".repeat(length)}`;

		expect(firstMessage(pastedGuestsSchema.safeParse({ text }))).toBe(message);
	});

	it.each([
		[maxPastedLines, true],
		[maxPastedLines + 1, false]
	])("should accept a paste of %j lines: %j", (count, accepted) => {
		const text = ["Rahim", ...Array.from({ length: count - 1 }, () => "")].join("\n");

		const result = pastedGuestsSchema.safeParse({ text });

		expect(result.success).toBe(accepted);
		if (!accepted) {
			expect(firstMessage(result)).toBe("This list has too many lines. Paste it in parts.");
		}
	});
});
